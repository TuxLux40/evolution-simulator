// WebGPU compute backend: batches the whole population's neural-net
// feed-forward evaluation into a single compute dispatch per simStep,
// instead of walking each individual's connection list in a JS loop.
//
// Sensor readings still happen on the CPU (they need the grid, signals, and
// neighbors). Only sensors a living creature's wires actually use are read.
// RANDOM is sampled once per wire, matching feedForward.ts. The weighted
// sum itself runs on the GPU. The shader is a port of evaluateNetLikeShader()
// in gpuLogic.ts — keep the two in lockstep. CI runs that JS twin, not this
// WGSL (runners have no WebGPU). GPU tanh() is f32, so live results can
// differ from the JS reference by a few ulps.
//
// After every step, neuron outputs are copied back onto the creature so the
// inspector and a mid-generation switch to the CPU see the same state.
//
// Buffers stay within the WebGPU-guaranteed minimum of 8 storage buffers per
// shader stage: each connection is one u32 (source/sink type+index) plus one
// f32 weight and one f32 sensor sample; per-individual driven-neuron flags
// are a single u32 bitmask (maxNeurons is capped at 24, well under 32 bits).
// A pinned neuron is uploaded with its forced output and its driven bit
// clear, so the shader leaves it alone.

import { weightAsFloat } from './genome';
import { Sensor, Action } from './sensorsActions';
import { fillConnectionSensorSamples, packConnection } from './gpuLogic';
import type { SimWorld } from './world';
import type { FeedForwardBackend } from './backend';
import type { ComputeBackend } from './params';

export const GPU_MAX_NEURONS = 24; // shader-side cap; UI clamps maxNumberNeurons to this
const NUM_SENSES = Sensor.NUM_SENSES;
const NUM_ACTIONS = Action.NUM_ACTIONS;

export const GPU_FEED_FORWARD_SHADER = /* wgsl */ `
struct Uniforms {
  population: u32,
  maxNeurons: u32,
  numSenses: u32,
  numActions: u32,
};

@group(0) @binding(0) var<storage, read> connPacked: array<u32>;   // sourceType:1 | sourceNum:8 | sinkNum:8 | sinkType:1
@group(0) @binding(1) var<storage, read> connWeight: array<f32>;
@group(0) @binding(2) var<storage, read> connOffsetCount: array<u32>; // [offset0,count0,offset1,count1,...]
@group(0) @binding(3) var<storage, read> drivenFlags: array<u32>;   // bitmask per individual; pinned neurons are clear
@group(0) @binding(4) var<storage, read_write> neuronOutputs: array<f32>;
@group(0) @binding(5) var<storage, read> connSensorSample: array<f32>; // one sample per connection; neuron sources ignored
@group(0) @binding(6) var<storage, read_write> actionLevels: array<f32>;
@group(0) @binding(7) var<storage, read> aliveFlags: array<u32>;
@group(0) @binding(8) var<uniform> uniforms: Uniforms;

const MAX_NEURONS: u32 = ${GPU_MAX_NEURONS}u;
const NUM_ACTIONS_CONST: u32 = ${NUM_ACTIONS}u;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= uniforms.population) { return; }
  // numSenses stays in the uniform so the CPU layout has a stable 16-byte record.
  if (uniforms.numSenses == 0u) { return; }
  if (aliveFlags[i] == 0u) { return; }

  var acc: array<f32, MAX_NEURONS>;
  for (var n: u32 = 0u; n < MAX_NEURONS; n = n + 1u) { acc[n] = 0.0; }
  var actionAcc: array<f32, NUM_ACTIONS_CONST>;
  for (var a: u32 = 0u; a < NUM_ACTIONS_CONST; a = a + 1u) { actionAcc[a] = 0.0; }

  let neuronBase = i * uniforms.maxNeurons;
  let cOffset = connOffsetCount[i * 2u];
  let cCount = connOffsetCount[i * 2u + 1u];
  let driven = drivenFlags[i];
  var latched = false;

  for (var k: u32 = 0u; k < cCount; k = k + 1u) {
    let ci = cOffset + k;
    let packed = connPacked[ci];
    let sourceNum = packed & 0xFFu;
    let sourceType = (packed >> 8u) & 0x1u;
    let sinkNum = (packed >> 9u) & 0xFFu;
    let sinkType = (packed >> 17u) & 0x1u;

    // Same latch as the CPU: internal outputs update at the first action
    // wire, and only then. A net with no action wire keeps its outputs.
    if (sinkType == 1u && !latched) {
      for (var n: u32 = 0u; n < uniforms.maxNeurons; n = n + 1u) {
        if (((driven >> n) & 1u) != 0u) {
          neuronOutputs[neuronBase + n] = tanh(acc[n]);
        }
      }
      latched = true;
    }

    var inputVal: f32;
    if (sourceType == 1u) {
      inputVal = connSensorSample[ci];
    } else {
      inputVal = neuronOutputs[neuronBase + sourceNum];
    }

    let weighted = inputVal * connWeight[ci];
    if (sinkType == 1u) {
      actionAcc[sinkNum] = actionAcc[sinkNum] + weighted;
    } else {
      acc[sinkNum] = acc[sinkNum] + weighted;
    }
  }

  let actionBase = i * uniforms.numActions;
  for (var a: u32 = 0u; a < uniforms.numActions; a = a + 1u) {
    actionLevels[actionBase + a] = actionAcc[a];
  }
}
`;

export async function isWebGpuAvailable(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('gpu' in navigator)) return false;
  try {
    const gpu = (navigator as Navigator & { gpu: GPU }).gpu;
    const adapter = await gpu.requestAdapter();
    return adapter !== null;
  } catch {
    return false;
  }
}

export class GpuFeedForwardBackend implements FeedForwardBackend {
  readonly kind: ComputeBackend = 'gpu';
  private device: GPUDevice | null = null;
  private pipeline: GPUComputePipeline | null = null;
  private ready: Promise<void>;
  // Serializes prepare / evaluate / dispose. The engine also waits for
  // prepareGeneration before the next step; this queue is the backstop if a
  // caller forgets to await.
  private tail: Promise<void> = Promise.resolve();

  // Per-generation buffers (rebuilt in prepareGeneration)
  private population = 0;
  private maxNeurons = 0;
  private connectionCount = 0;
  private uniformBuffer: GPUBuffer | null = null;
  private connPackedBuffer: GPUBuffer | null = null;
  private connWeightBuffer: GPUBuffer | null = null;
  private connOffsetCountBuffer: GPUBuffer | null = null;
  private drivenFlagsBuffer: GPUBuffer | null = null;
  private neuronOutputsBuffer: GPUBuffer | null = null;
  private connSampleBuffer: GPUBuffer | null = null;
  private actionLevelsBuffer: GPUBuffer | null = null;
  private actionLevelsReadBuffer: GPUBuffer | null = null;
  private neuronOutputsReadBuffer: GPUBuffer | null = null;
  private aliveFlagsBuffer: GPUBuffer | null = null;
  private bindGroup: GPUBindGroup | null = null;

  private connCounts = new Uint32Array(0);
  private sensorScratch = new Float32Array(1);
  private neuronScratch = new Float32Array(1);
  private aliveScratch = new Uint32Array(1);
  private drivenScratch = new Uint32Array(1);
  private readonly sensorCache = new Float32Array(NUM_SENSES);
  private readonly sensorSeen = new Uint8Array(NUM_SENSES);

  constructor() {
    this.ready = this.init();
  }

  private enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.tail.then(fn, fn);
    this.tail = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  private async init(): Promise<void> {
    const gpu = (navigator as Navigator & { gpu?: GPU }).gpu;
    if (!gpu) throw new Error('WebGPU not supported in this browser');
    const adapter = await gpu.requestAdapter();
    if (!adapter) throw new Error('No WebGPU adapter available');
    this.device = await adapter.requestDevice();
    const shaderModule = this.device.createShaderModule({ code: GPU_FEED_FORWARD_SHADER });
    this.pipeline = this.device.createComputePipeline({
      layout: 'auto',
      compute: { module: shaderModule, entryPoint: 'main' },
    });
  }

  async waitUntilReady(): Promise<void> {
    await this.ready;
  }

  private freeBuffers(): void {
    this.connPackedBuffer?.destroy();
    this.connWeightBuffer?.destroy();
    this.connOffsetCountBuffer?.destroy();
    this.drivenFlagsBuffer?.destroy();
    this.uniformBuffer?.destroy();
    this.neuronOutputsBuffer?.destroy();
    this.connSampleBuffer?.destroy();
    this.actionLevelsBuffer?.destroy();
    this.actionLevelsReadBuffer?.destroy();
    this.neuronOutputsReadBuffer?.destroy();
    this.aliveFlagsBuffer?.destroy();
    this.connPackedBuffer = null;
    this.connWeightBuffer = null;
    this.connOffsetCountBuffer = null;
    this.drivenFlagsBuffer = null;
    this.uniformBuffer = null;
    this.neuronOutputsBuffer = null;
    this.connSampleBuffer = null;
    this.actionLevelsBuffer = null;
    this.actionLevelsReadBuffer = null;
    this.neuronOutputsReadBuffer = null;
    this.aliveFlagsBuffer = null;
    this.bindGroup = null;
  }

  async prepareGeneration(world: SimWorld): Promise<void> {
    return this.enqueue(() => this.prepareGenerationBody(world));
  }

  private async prepareGenerationBody(world: SimWorld): Promise<void> {
    await this.ready;
    const device = this.device!;
    this.freeBuffers();

    const population = world.params.population;
    const maxNeurons = Math.min(world.params.maxNumberNeurons, GPU_MAX_NEURONS);
    this.population = population;
    this.maxNeurons = maxNeurons;

    const packed: number[] = [];
    const weight: number[] = [];
    const connOffsetCount = new Uint32Array(Math.max(population, 1) * 2);
    const drivenFlags = new Uint32Array(Math.max(population, 1));
    const connCounts = new Uint32Array(Math.max(population, 1));

    for (let i = 0; i < population; i++) {
      const indiv = world.individuals[i + 1];
      connOffsetCount[i * 2] = packed.length;
      if (indiv && indiv.alive) {
        const nnet = indiv.nnet;
        const count = nnet.connections.length;
        connOffsetCount[i * 2 + 1] = count;
        connCounts[i] = count;
        for (const c of nnet.connections) {
          packed.push(packConnection(c));
          weight.push(weightAsFloat(c));
        }
        drivenFlags[i] = drivenMask(indiv, maxNeurons);
      }
    }

    this.connectionCount = packed.length;
    this.connCounts = connCounts;

    const makeBuf = (arr: Uint32Array | Float32Array, usage: number): GPUBuffer => {
      const size = Math.max(arr.byteLength, 4);
      const buf = device.createBuffer({ size, usage, mappedAtCreation: true });
      new (arr.constructor as typeof Uint32Array | typeof Float32Array)(buf.getMappedRange()).set(arr as never);
      buf.unmap();
      return buf;
    };

    const STORAGE = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC;

    this.connPackedBuffer = makeBuf(new Uint32Array(packed), STORAGE);
    this.connWeightBuffer = makeBuf(new Float32Array(weight), STORAGE);
    this.connOffsetCountBuffer = makeBuf(connOffsetCount, STORAGE);
    this.drivenFlagsBuffer = makeBuf(drivenFlags, STORAGE);

    const neuronFloats = Math.max(population * maxNeurons, 1);
    const initialNeuronOutputs = new Float32Array(neuronFloats);
    initialNeuronOutputs.fill(0.5);
    for (let i = 0; i < population; i++) {
      const indiv = world.individuals[i + 1];
      if (!indiv) continue;
      const base = i * maxNeurons;
      const neurons = indiv.nnet.neurons;
      for (let n = 0; n < neurons.length && n < maxNeurons; n++) initialNeuronOutputs[base + n] = neurons[n].output;
    }
    this.neuronOutputsBuffer = makeBuf(initialNeuronOutputs, STORAGE);

    const sampleFloats = Math.max(this.connectionCount, 1);
    this.sensorScratch = new Float32Array(sampleFloats);
    this.neuronScratch = new Float32Array(neuronFloats);
    this.aliveScratch = new Uint32Array(Math.max(population, 1));
    this.drivenScratch = new Uint32Array(Math.max(population, 1));

    this.connSampleBuffer = device.createBuffer({
      size: sampleFloats * 4,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    const actionBytes = Math.max(population * NUM_ACTIONS * 4, 4);
    this.actionLevelsBuffer = device.createBuffer({
      size: actionBytes,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
    });
    this.actionLevelsReadBuffer = device.createBuffer({
      size: actionBytes,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    });
    const neuronBytes = neuronFloats * 4;
    this.neuronOutputsReadBuffer = device.createBuffer({
      size: neuronBytes,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    });
    this.aliveFlagsBuffer = device.createBuffer({
      size: Math.max(population * 4, 4),
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });

    const uniformData = new Uint32Array([population, maxNeurons, NUM_SENSES, NUM_ACTIONS]);
    this.uniformBuffer = device.createBuffer({
      size: 16,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    device.queue.writeBuffer(this.uniformBuffer, 0, uniformData);

    this.bindGroup = device.createBindGroup({
      layout: this.pipeline!.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.connPackedBuffer } },
        { binding: 1, resource: { buffer: this.connWeightBuffer } },
        { binding: 2, resource: { buffer: this.connOffsetCountBuffer } },
        { binding: 3, resource: { buffer: this.drivenFlagsBuffer } },
        { binding: 4, resource: { buffer: this.neuronOutputsBuffer } },
        { binding: 5, resource: { buffer: this.connSampleBuffer } },
        { binding: 6, resource: { buffer: this.actionLevelsBuffer } },
        { binding: 7, resource: { buffer: this.aliveFlagsBuffer } },
        { binding: 8, resource: { buffer: this.uniformBuffer } },
      ],
    });
  }

  async evaluateStep(world: SimWorld): Promise<Float32Array[]> {
    return this.enqueue(() => this.evaluateStepBody(world));
  }

  private async evaluateStepBody(world: SimWorld): Promise<Float32Array[]> {
    await this.ready;
    const device = this.device!;
    const population = this.population;
    const maxNeurons = this.maxNeurons;

    this.aliveScratch.fill(0);
    this.drivenScratch.fill(0);
    this.sensorScratch.fill(0);

    let cursor = 0;
    for (let i = 0; i < population; i++) {
      const indiv = world.individuals[i + 1];
      const count = this.connCounts[i] ?? 0;
      const neuronBase = i * maxNeurons;
      if (indiv) {
        const neurons = indiv.nnet.neurons;
        for (let n = 0; n < neurons.length && n < maxNeurons; n++) this.neuronScratch[neuronBase + n] = neurons[n].output;
        if (indiv.alive) {
          this.aliveScratch[i] = 1;
          this.drivenScratch[i] = drivenMask(indiv, maxNeurons);
          if (count > 0) {
            fillConnectionSensorSamples(world, indiv, indiv.nnet.connections, this.sensorScratch, cursor, this.sensorCache, this.sensorSeen);
          }
        }
      }
      cursor += count;
    }

    device.queue.writeBuffer(this.connSampleBuffer!, 0, this.sensorScratch);
    device.queue.writeBuffer(this.aliveFlagsBuffer!, 0, this.aliveScratch);
    device.queue.writeBuffer(this.drivenFlagsBuffer!, 0, this.drivenScratch);
    device.queue.writeBuffer(this.neuronOutputsBuffer!, 0, this.neuronScratch);

    const encoder = device.createCommandEncoder();
    const pass = encoder.beginComputePass();
    pass.setPipeline(this.pipeline!);
    pass.setBindGroup(0, this.bindGroup!);
    pass.dispatchWorkgroups(Math.ceil(Math.max(population, 1) / 64));
    pass.end();
    const actionBytes = Math.max(population * NUM_ACTIONS * 4, 4);
    const neuronBytes = this.neuronScratch.byteLength;
    encoder.copyBufferToBuffer(this.actionLevelsBuffer!, 0, this.actionLevelsReadBuffer!, 0, actionBytes);
    encoder.copyBufferToBuffer(this.neuronOutputsBuffer!, 0, this.neuronOutputsReadBuffer!, 0, neuronBytes);
    device.queue.submit([encoder.finish()]);

    await this.actionLevelsReadBuffer!.mapAsync(GPUMapMode.READ);
    const mappedActions = new Float32Array(this.actionLevelsReadBuffer!.getMappedRange());
    const results: Float32Array[] = new Array(population + 1);
    for (let i = 0; i < population; i++) {
      const indiv = world.individuals[i + 1];
      if (!indiv || !indiv.alive) continue;
      results[i + 1] = mappedActions.slice(i * NUM_ACTIONS, (i + 1) * NUM_ACTIONS);
    }
    this.actionLevelsReadBuffer!.unmap();

    await this.neuronOutputsReadBuffer!.mapAsync(GPUMapMode.READ);
    const mappedNeurons = new Float32Array(this.neuronOutputsReadBuffer!.getMappedRange());
    for (let i = 0; i < population; i++) {
      const indiv = world.individuals[i + 1];
      if (!indiv || !indiv.alive) continue;
      const base = i * maxNeurons;
      const neurons = indiv.nnet.neurons;
      // Leave a pin set while this dispatch was in flight alone. The shader
      // was uploaded the pre-step value and (for pins) told not to write it.
      for (let n = 0; n < neurons.length && n < maxNeurons; n++) {
        if (!neurons[n].pinned) neurons[n].output = mappedNeurons[base + n];
      }
    }
    this.neuronOutputsReadBuffer!.unmap();

    return results;
  }

  dispose(): void {
    void this.enqueue(async () => {
      this.freeBuffers();
      this.device?.destroy();
      this.device = null;
      this.pipeline = null;
    });
  }
}

function drivenMask(indiv: { nnet: { neurons: { driven: boolean; pinned: boolean }[] } }, maxNeurons: number): number {
  let mask = 0;
  const neurons = indiv.nnet.neurons;
  for (let n = 0; n < neurons.length && n < maxNeurons; n++) {
    if (neurons[n].driven && !neurons[n].pinned) mask |= 1 << n;
  }
  return mask >>> 0;
}
