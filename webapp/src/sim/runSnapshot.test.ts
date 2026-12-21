import { describe, expect, it } from 'vitest';
import { CpuFeedForwardBackend } from './backend';
import { SimulationEngine } from './engine';
import { ShaderLogicBackend } from './gpuLogic';
import { MemoryStore } from '../persist/keyValue';
import { readQuickSlot, readSlotIndex, writeQuickSlot } from '../persist/runSlots';
import { BarrierType, Challenge, DEFAULT_PARAMS, TerrainType, type SimParams } from './params';
import { parseRunSnapshot, validateRunSnapshot, type RunSnapshot } from './runSnapshot';

function params(seed: number, patch: Partial<SimParams> = {}): SimParams {
  return {
    ...DEFAULT_PARAMS,
    sizeX: 20,
    sizeY: 20,
    population: 10,
    stepsPerGeneration: 5,
    maxGenerations: 0,
    genomeInitialLength: 10,
    genomeMaxLength: 20,
    maxNumberNeurons: 4,
    pointMutationRate: 0.003,
    sexualReproduction: true,
    killEnable: true,
    killUsesTrueRng: false,
    deterministic: true,
    rngSeed: seed,
    challenge: Challenge.CORNER,
    barrierType: BarrierType.HORIZONTAL_BAR,
    terrainType: TerrainType.ALTERNATING_BANDS,
    computeBackend: 'cpu',
    ...patch,
  };
}

function fingerprint(engine: SimulationEngine): string {
  const snap = engine.getSnapshot();
  let scent = 0;
  for (let x = 0; x < snap.sizeX; x++) {
    for (let y = 0; y < snap.sizeY; y++) scent += snap.signalMagnitudeAt(x, y);
  }
  const creatures = snap.individuals
    .map((ind) => {
      const detail = engine.getIndividualDetail(ind.uid);
      const neurons = detail?.neurons.map((n) => `${n.output}:${n.pinned ? 1 : 0}:${n.driven ? 1 : 0}`).join(',') ?? '';
      const lineage = engine
        .getLineage(ind.uid, 4)
        .map((rec) => rec.uid)
        .join('.');
      return `${ind.uid}@${ind.x},${ind.y},${neurons},${lineage}`;
    })
    .join(';');
  const barriers = snap.barrierLocations.map((loc) => `${loc.x},${loc.y}`).join('.');
  return `${snap.generation}/${snap.simStep}/${snap.aliveCount}/${snap.survivorHistory.join(',')}|${scent}|${barriers}|${creatures}`;
}

async function engineWithNeuron(): Promise<{ engine: SimulationEngine; uid: number }> {
  for (let seed = 1; seed < 40; seed++) {
    const engine = new SimulationEngine(params(seed));
    for (const ind of engine.getSnapshot().individuals) {
      const detail = engine.getIndividualDetail(ind.uid);
      if (detail && detail.neurons.length > 0) return { engine, uid: ind.uid };
    }
  }
  throw new Error('expected a creature with a neuron');
}

async function stepped(seed = 42, steps = 8, patch?: Partial<SimParams>): Promise<SimulationEngine> {
  const engine = new SimulationEngine(params(seed, patch));
  for (let i = 0; i < steps; i++) await engine.stepOnce();
  return engine;
}

describe('run snapshots', () => {
  it('round-trips a running world through JSON and continues the same way', async () => {
    const original = await stepped();
    const captured = await original.captureRunSnapshot('2026-12-21T12:00:00.000Z');
    const parsed = parseRunSnapshot(JSON.stringify(captured));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.snapshot.params).toEqual(captured.params);
    expect(parsed.snapshot.survivorHistory).toEqual(captured.survivorHistory);

    const restored = new SimulationEngine(params(1));
    const result = await restored.restoreRunSnapshot(parsed.snapshot);
    expect(result.ok).toBe(true);
    expect(fingerprint(restored)).toBe(fingerprint(original));

    await original.stepOnce();
    await restored.stepOnce();
    expect(fingerprint(restored)).toBe(fingerprint(original));
    await original.stepOnce();
    expect(fingerprint(restored)).not.toBe(fingerprint(original));
  });

  it('keeps CPU and GPU-logic runs in step after a restore', async () => {
    const cpu = await stepped(7, 6);
    const captured = await cpu.captureRunSnapshot('2026-12-21T12:00:00.000Z');
    const gpu = new SimulationEngine(params(7), new ShaderLogicBackend());
    const result = await gpu.restoreRunSnapshot(captured);
    expect(result.ok).toBe(true);
    expect(fingerprint(gpu)).toBe(fingerprint(cpu));
    for (let i = 0; i < 4; i++) {
      await cpu.stepOnce();
      await gpu.stepOnce();
    }
    expect(fingerprint(gpu)).toBe(fingerprint(cpu));
    expect(gpu.params.computeBackend).toBe('gpu');
  });

  it('asks the active backend to rebuild after a restore, and not after a rejected one', async () => {
    class CountingBackend extends CpuFeedForwardBackend {
      prepares = 0;
      override prepareGeneration(): void {
        this.prepares += 1;
      }
    }
    const backend = new CountingBackend();
    const engine = new SimulationEngine(params(3), backend);
    expect(backend.prepares).toBe(1);
    const before = fingerprint(engine);
    const captured = await engine.captureRunSnapshot('2026-12-21T12:00:00.000Z');
    const rejected = await engine.restoreRunSnapshot({ ...captured, individuals: [] } as unknown as RunSnapshot);
    expect(rejected.ok).toBe(false);
    expect(backend.prepares).toBe(1);
    expect(fingerprint(engine)).toBe(before);

    const accepted = await engine.restoreRunSnapshot(captured);
    expect(accepted.ok).toBe(true);
    expect(backend.prepares).toBe(2);
    expect(fingerprint(engine)).toBe(before);
  });

  it('keeps a pinned neuron pinned across save and load', async () => {
    const { engine, uid } = await engineWithNeuron();
    engine.setNeuronOverride(uid, 0, true, 0.25);
    const captured = await engine.captureRunSnapshot('2026-12-21T12:00:00.000Z');
    const other = new SimulationEngine(params(11));
    expect((await other.restoreRunSnapshot(captured)).ok).toBe(true);
    expect(other.getIndividualDetail(uid)?.neurons[0]).toMatchObject({ pinned: true, output: 0.25 });
    await other.stepOnce();
    expect(other.getIndividualDetail(uid)?.neurons[0]).toMatchObject({ pinned: true, output: 0.25 });
  });

  it('restores a scent cell that was written into the file', async () => {
    const engine = await stepped(5, 2);
    const captured = await engine.captureRunSnapshot('2026-12-21T12:00:00.000Z');
    const withScent = { ...captured, signals: [{ x: 2, y: 3, mag: 9 }] };
    const parsed = validateRunSnapshot(withScent);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect((await engine.restoreRunSnapshot(parsed.snapshot)).ok).toBe(true);
    const snap = engine.getSnapshot();
    expect(snap.signalMagnitudeAt(2, 3)).toBe(9);
    expect(snap.signalMagnitudeAt(0, 0)).toBe(0);
  });

  it('rejects malformed JSON and a file from another schema without changing the world', async () => {
    const engine = await stepped(9, 3);
    const before = fingerprint(engine);
    expect(parseRunSnapshot('{').ok).toBe(false);
    expect(parseRunSnapshot('null').ok).toBe(false);
    expect(parseRunSnapshot('[]').ok).toBe(false);
    const wrongSchema = parseRunSnapshot(JSON.stringify({ schema: 'other', version: 1 }));
    expect(wrongSchema.ok).toBe(false);
    if (!wrongSchema.ok) expect(wrongSchema.code).toBe('bad-schema');
    const future = parseRunSnapshot(JSON.stringify({ schema: 'evolution-sim-run', version: 2 }));
    expect(future.ok).toBe(false);
    if (!future.ok) expect(future.code).toBe('unsupported-version');
    expect(fingerprint(engine)).toBe(before);
  });

  it('rejects overlapping creatures and a neuron that does not match its wiring', async () => {
    const { engine, uid } = await engineWithNeuron();
    const captured = await engine.captureRunSnapshot('2026-12-21T12:00:00.000Z');
    const [first, second] = captured.individuals;
    expect(first && second).toBeTruthy();
    if (!first || !second) return;
    const overlap = {
      ...captured,
      individuals: captured.individuals.map((indiv) => (indiv.index === second.index ? { ...indiv, loc: { ...first.loc }, alive: true } : indiv)),
    };
    const overlapped = validateRunSnapshot(overlap);
    expect(overlapped.ok).toBe(false);
    if (!overlapped.ok) expect(overlapped.code).toBe('bad-individuals');

    const brokenBrain = {
      ...captured,
      individuals: captured.individuals.map((indiv) =>
        indiv.uid === uid ? { ...indiv, neurons: indiv.neurons.map((neuron, i) => (i === 0 ? { ...neuron, driven: !neuron.driven } : neuron)) } : indiv,
      ),
    };
    const broken = validateRunSnapshot(brokenBrain);
    expect(broken.ok).toBe(false);
    if (!broken.ok) expect(broken.code).toBe('bad-individuals');
  });

  it('keeps the newest 500 survivor counts and clamps a neuron sitting a hair outside -1..1', async () => {
    const engine = new SimulationEngine(params(8));
    const captured = await engine.captureRunSnapshot('2026-12-21T12:00:00.000Z');
    const history = Array.from({ length: 501 }, (_, i) => i % 3);
    const withHistory = {
      ...captured,
      survivorHistory: history,
      lastSurvivorCount: history[history.length - 1],
      generation: 501,
      individuals: captured.individuals.map((indiv) => ({ ...indiv, generation: Math.min(indiv.generation, 501) })),
    };
    const parsed = validateRunSnapshot(withHistory);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.snapshot.survivorHistory).toHaveLength(500);
    expect(parsed.snapshot.survivorHistory[0]).toBe(history[1]);
    expect(parsed.snapshot.survivorHistory[499]).toBe(history[500]);

    const host = captured.individuals.find((indiv) => indiv.neurons.length > 0);
    expect(host).toBeTruthy();
    if (!host) return;
    const clamped = validateRunSnapshot({
      ...captured,
      individuals: captured.individuals.map((indiv) =>
        indiv.uid === host.uid ? { ...indiv, neurons: indiv.neurons.map((n, i) => (i === 0 ? { ...n, output: 1.0000001 } : n)) } : indiv,
      ),
    });
    expect(clamped.ok).toBe(true);
    if (clamped.ok) {
      const neuron = clamped.snapshot.individuals.find((indiv) => indiv.uid === host.uid)?.neurons[0];
      expect(neuron?.output).toBe(1);
    }
    const wild = validateRunSnapshot({
      ...captured,
      individuals: captured.individuals.map((indiv) =>
        indiv.uid === host.uid ? { ...indiv, neurons: indiv.neurons.map((n, i) => (i === 0 ? { ...n, output: 2 } : n)) } : indiv,
      ),
    });
    expect(wild.ok).toBe(false);
  });

  it('round-trips a quick slot and rejects a damaged one', async () => {
    const engine = await stepped(6, 4);
    const captured = await engine.captureRunSnapshot('2026-12-21T12:00:00.000Z');
    const store = new MemoryStore();
    expect(writeQuickSlot(store, 2, captured).ok).toBe(true);
    expect(readSlotIndex(store)[1]).toEqual({ savedAt: captured.savedAt, generation: captured.generation });
    const loaded = readQuickSlot(store, 2);
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    const other = new SimulationEngine(params(1));
    expect((await other.restoreRunSnapshot(loaded.snapshot)).ok).toBe(true);
    expect(fingerprint(other)).toBe(fingerprint(engine));

    const damaged = new MemoryStore();
    expect(readQuickSlot(damaged, 1)).toEqual({ ok: false, code: 'missing' });
    expect(writeQuickSlot(damaged, 1, { schema: 'evolution-sim-run', version: 1 } as unknown as RunSnapshot).ok).toBe(true);
    expect(readQuickSlot(damaged, 1).ok).toBe(false);
  });
});
