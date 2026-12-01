// CPU feed-forward vs the JS twin of the GPU shader.
// The WGSL in gpuFeedForward.ts is not executed here: Node has no WebGPU
// device, and neither do the GitHub runners. See webapp/README.md "Tests".

import { describe, expect, it } from 'vitest';
import { feedForward } from './feedForward';
import { GPU_FEED_FORWARD_SHADER } from './gpuFeedForward';
import { evaluateNetLikeShader, fillConnectionSensorSamples, packConnection, unpackConnection, ShaderLogicBackend } from './gpuLogic';
import { CpuFeedForwardBackend } from './backend';
import { SimulationEngine } from './engine';
import { SOURCE_NEURON, SOURCE_SENSOR, SINK_ACTION, SINK_NEURON, type Gene, type NeuralNetNeuron } from './genome';
import { Compass } from './geometry';
import { Grid, Signals } from './grid';
import type { Indiv } from './individual';
import { Action, Sensor } from './sensorsActions';
import { Rng } from './random';
import { BarrierType, Challenge, DEFAULT_PARAMS, TerrainType, type SimParams } from './params';
import type { SimWorld } from './world';

function gene(partial: Pick<Gene, 'sourceType' | 'sourceNum' | 'sinkType' | 'sinkNum'> & { weight?: number }): Gene {
  return { weight: 8192, ...partial };
}

function makeWorld(seed: number, neurons: NeuralNetNeuron[], connections: Gene[]): { world: SimWorld; indiv: Indiv } {
  const params: SimParams = { ...DEFAULT_PARAMS, sizeX: 8, sizeY: 8, population: 1, deterministic: true, rngSeed: seed, maxNumberNeurons: 4 };
  const rng = new Rng(seed);
  const grid = new Grid(params.sizeX, params.sizeY);
  const indiv: Indiv = {
    alive: true,
    index: 1,
    uid: 1,
    generation: 0,
    parentUids: null,
    loc: { x: 3, y: 2 },
    birthLoc: { x: 3, y: 2 },
    age: 4,
    genome: connections,
    nnet: { neurons: neurons.map((n) => ({ ...n })), connections: connections.map((c) => ({ ...c })) },
    responsiveness: 0.5,
    oscPeriod: 34,
    longProbeDist: 8,
    lastMoveDir: Compass.E,
    challengeBits: 0,
  };
  const world: SimWorld = {
    grid,
    signals: new Signals(params.sizeX, params.sizeY),
    individuals: [undefined as unknown as Indiv, indiv],
    params,
    rng,
    killRng: new Rng(seed + 1),
    simStep: 3,
    deathQueue: [],
    moveQueue: [],
  };
  return { world, indiv };
}

function runBoth(seed: number, neurons: NeuralNetNeuron[], connections: Gene[]) {
  const cpu = makeWorld(seed, neurons, connections);
  const cpuActions = feedForward(cpu.world, cpu.indiv);

  const gpu = makeWorld(seed, neurons, connections);
  const samples = new Float64Array(connections.length);
  const cache = new Float32Array(Sensor.NUM_SENSES);
  const seen = new Uint8Array(Sensor.NUM_SENSES);
  fillConnectionSensorSamples(gpu.world, gpu.indiv, gpu.indiv.nnet.connections, samples, 0, cache, seen);
  const gpuActions = evaluateNetLikeShader(gpu.indiv.nnet.neurons, gpu.indiv.nnet.connections, samples);

  return { cpu, gpu, cpuActions, gpuActions };
}

function expectSame(seed: number, neurons: NeuralNetNeuron[], connections: Gene[]) {
  const { cpu, gpu, cpuActions, gpuActions } = runBoth(seed, neurons, connections);
  expect(Array.from(gpuActions)).toEqual(Array.from(cpuActions));
  expect(gpu.indiv.nnet.neurons.map((n) => n.output)).toEqual(cpu.indiv.nnet.neurons.map((n) => n.output));
  expect(gpu.world.rng.nextUint32()).toBe(cpu.world.rng.nextUint32());
}

const PARITY_PARAMS: SimParams = {
  ...DEFAULT_PARAMS,
  sizeX: 24,
  sizeY: 24,
  population: 8,
  stepsPerGeneration: 6,
  maxGenerations: 0,
  genomeInitialLength: 12,
  genomeMaxLength: 24,
  maxNumberNeurons: 4,
  pointMutationRate: 0.002,
  geneInsertionDeletionRate: 0.001,
  sexualReproduction: true,
  chooseParentsByFitness: true,
  killEnable: true,
  killUsesTrueRng: false,
  deterministic: true,
  rngSeed: 20261201,
  challenge: Challenge.RIGHT_HALF,
  barrierType: BarrierType.VERTICAL_BAR_CONSTANT,
  terrainType: TerrainType.GRADIENT,
  stepsPerFrame: 1,
};

const TRACE_STEPS = 14;

function fnv(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function describeRun(engine: SimulationEngine): string {
  const snap = engine.getSnapshot();
  const creatures = snap.individuals.map((ind) => {
    const detail = engine.getIndividualDetail(ind.uid);
    const neurons = detail?.neurons.map((n) => String(n.output)).join(',') ?? '';
    return `${ind.uid}@${ind.x},${ind.y}[${neurons}]`;
  });
  return `g${snap.generation} s${snap.simStep} a${snap.aliveCount} h${snap.survivorHistory.join('.')} ${creatures.join(' ')}`;
}

async function trace(params: SimParams, backend: CpuFeedForwardBackend | ShaderLogicBackend): Promise<string> {
  const engine = new SimulationEngine(params, backend);
  const frames: string[] = [];
  for (let step = 0; step < TRACE_STEPS; step++) {
    await engine.stepOnce();
    frames.push(describeRun(engine));
  }
  return frames.join('\n');
}

describe('feed-forward parity', () => {
  it('keeps the WGSL port on the same rules as the JS twin', () => {
    // CI never runs the shader. This only catches a revert of the two
    // rules that used to disagree with the CPU: per-wire sensor samples,
    // and no neuron update when the net has no action wire.
    expect(GPU_FEED_FORWARD_SHADER).toContain('connSensorSample[ci]');
    expect(GPU_FEED_FORWARD_SHADER).toContain('sinkType == 1u && !latched');
    expect(GPU_FEED_FORWARD_SHADER).not.toContain('if (!latched)');
  });

  it('packs connections the way the shader unpacks them', () => {
    const samples: Gene[] = [
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.RANDOM, sinkType: SINK_ACTION, sinkNum: Action.MOVE_X }),
      gene({ sourceType: SOURCE_NEURON, sourceNum: 3, sinkType: SINK_NEURON, sinkNum: 7, weight: -4000 }),
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.LOC_Y, sinkType: SINK_NEURON, sinkNum: 0 }),
    ];
    for (const c of samples) {
      expect(unpackConnection(packConnection(c))).toEqual({
        sourceType: c.sourceType,
        sourceNum: c.sourceNum,
        sinkType: c.sinkType,
        sinkNum: c.sinkNum,
      });
    }
  });

  it('matches the CPU on a sensor-neuron-action chain', () => {
    expectSame(7, [{ output: 0.5, driven: true, pinned: false }], [
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.LOC_X, sinkType: SINK_NEURON, sinkNum: 0 }),
      gene({ sourceType: SOURCE_NEURON, sourceNum: 0, sinkType: SINK_ACTION, sinkNum: Action.MOVE_X }),
    ]);
    const { cpu } = runBoth(7, [{ output: 0.5, driven: true, pinned: false }], [
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.LOC_X, sinkType: SINK_NEURON, sinkNum: 0 }),
      gene({ sourceType: SOURCE_NEURON, sourceNum: 0, sinkType: SINK_ACTION, sinkNum: Action.MOVE_X }),
    ]);
    expect(cpu.indiv.nnet.neurons[0].output).not.toBe(0.5);
  });

  it('draws RANDOM once per wire, and both paths consume the same stream', () => {
    const neurons = [{ output: 0.5, driven: true, pinned: false }];
    const connections = [
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.RANDOM, sinkType: SINK_NEURON, sinkNum: 0 }),
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.RANDOM, sinkType: SINK_ACTION, sinkNum: Action.MOVE_X }),
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.RANDOM, sinkType: SINK_ACTION, sinkNum: Action.MOVE_Y }),
    ];
    expectSame(11, neurons, connections);
    const { cpuActions } = runBoth(11, neurons, connections);
    expect(cpuActions[Action.MOVE_X]).not.toBe(cpuActions[Action.MOVE_Y]);
  });

  it('does not touch the RNG when the random sensor is unwired', () => {
    const connections = [
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.LOC_X, sinkType: SINK_ACTION, sinkNum: Action.MOVE_EAST }),
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.LOC_X, sinkType: SINK_ACTION, sinkNum: Action.MOVE_WEST }),
    ];
    expectSame(3, [], connections);
    const { cpu, cpuActions } = runBoth(3, [], connections);
    expect(cpuActions[Action.MOVE_EAST]).toBe(cpuActions[Action.MOVE_WEST]);
    expect(cpu.world.rng.nextUint32()).toBe(new Rng(3).nextUint32());
  });

  it('leaves neuron outputs alone when the net has no action wire', () => {
    const neurons = [{ output: 0.5, driven: true, pinned: false }];
    const connections = [gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.LOC_X, sinkType: SINK_NEURON, sinkNum: 0 })];
    expectSame(5, neurons, connections);
    const { cpu } = runBoth(5, neurons, connections);
    expect(cpu.indiv.nnet.neurons[0].output).toBe(0.5);
  });

  it('keeps a pinned neuron at its forced value', () => {
    const neurons = [{ output: 0.2, driven: true, pinned: true }];
    const connections = [
      gene({ sourceType: SOURCE_SENSOR, sourceNum: Sensor.LOC_X, sinkType: SINK_NEURON, sinkNum: 0 }),
      gene({ sourceType: SOURCE_NEURON, sourceNum: 0, sinkType: SINK_ACTION, sinkNum: Action.MOVE_X }),
    ];
    expectSame(9, neurons, connections);
    const { cpu, cpuActions } = runBoth(9, neurons, connections);
    expect(cpu.indiv.nnet.neurons[0].output).toBe(0.2);
    expect(cpuActions[Action.MOVE_X]).toBe(Math.fround(0.2));
  });
});

describe('CPU vs GPU-logic on a fixed seed', () => {
  it('replays the same creatures, places, and neuron outputs', async () => {
    const cpuTrace = await trace(PARITY_PARAMS, new CpuFeedForwardBackend());
    const gpuTrace = await trace(PARITY_PARAMS, new ShaderLogicBackend());
    expect(gpuTrace).toBe(cpuTrace);
    expect(cpuTrace).toContain('g2');
    const neuronGroups = [...cpuTrace.matchAll(/\[([^\]]*)\]/g)].map((match) => match[1]);
    expect(neuronGroups.some((group) => group.split(',').some((value) => value !== '' && value !== '0.5'))).toBe(true);
  });

  // Locked trace of the run above. Regenerate by printing fnv(cpuTrace) if the sim's rules change on purpose.
  it('matches the golden digest', async () => {
    const cpuTrace = await trace(PARITY_PARAMS, new CpuFeedForwardBackend());
    const digest = fnv(cpuTrace);
    if (digest !== 'd5eafc76') console.log(cpuTrace);
    expect(digest).toBe('d5eafc76');
  });
});
