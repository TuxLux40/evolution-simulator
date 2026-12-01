import { describe, expect, it } from 'vitest';
import { SimulationEngine } from './engine';
import { BarrierType, Challenge, DEFAULT_PARAMS, TerrainType, type SimParams } from './params';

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
    ...patch,
  };
}

function fingerprint(engine: SimulationEngine): string {
  const snap = engine.getSnapshot();
  const creatures = snap.individuals
    .map((ind) => {
      const detail = engine.getIndividualDetail(ind.uid);
      const neurons = detail?.neurons.map((n) => `${n.output}:${n.pinned ? 1 : 0}`).join(',') ?? '';
      return `${ind.x},${ind.y},${neurons}`;
    })
    .join(';');
  return `${snap.generation}/${snap.simStep}/${snap.aliveCount}/${snap.survivorHistory.join('.')}|${creatures}`;
}

async function run(seed: number, patch?: Partial<SimParams>): Promise<string> {
  const engine = new SimulationEngine(params(seed, patch));
  for (let i = 0; i < 16; i++) await engine.stepOnce();
  return fingerprint(engine);
}

describe('deterministic mode', () => {
  it('repeats a run from the same seed, including kill rolls', async () => {
    const a = await run(42);
    const b = await run(42);
    expect(b).toBe(a);
    expect(a).not.toBe(await run(43));
  });

  it('does not call Math.random while building or stepping a seeded run', async () => {
    const random = Math.random;
    let calls = 0;
    Math.random = () => {
      calls += 1;
      return random();
    };
    try {
      const engine = new SimulationEngine(params(99));
      expect(calls).toBe(0);
      await engine.reset();
      expect(calls).toBe(0);
      for (let i = 0; i < 8; i++) await engine.stepOnce();
      expect(calls).toBe(0);
    } finally {
      Math.random = random;
    }
  });

  it('still draws a fresh seed when deterministic mode is off', () => {
    const random = Math.random;
    let calls = 0;
    Math.random = () => {
      calls += 1;
      return random();
    };
    try {
      new SimulationEngine(params(1, { deterministic: false }));
      expect(calls).toBeGreaterThan(0);
    } finally {
      Math.random = random;
    }
  });
});
