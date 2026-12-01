// CPU-side twin of the WebGPU feed-forward.
//
// The browser shader in gpuFeedForward.ts is a straight port of
// evaluateNetLikeShader(). CI has no WebGPU device, so tests run this
// function (and ShaderLogicBackend) against the CPU feed-forward instead of
// compiling WGSL. Real GPU tanh() is f32, so a live device can still differ
// from these JS numbers by a few ulps; the wiring, the RANDOM-sensor rule,
// and which neurons get updated are what this module locks down.

import { getSensor } from './sensors';
import { weightAsFloat, SOURCE_SENSOR, SINK_ACTION, type Gene, type NeuralNetNeuron } from './genome';
import { Sensor, Action } from './sensorsActions';
import type { Indiv } from './individual';
import type { SimWorld } from './world';
import type { FeedForwardBackend } from './backend';
import type { ComputeBackend } from './params';

/** Bit layout read by the WGSL shader. sourceType:1 | sourceNum:8 | sinkNum:8 | sinkType:1 */
export function packConnection(c: Gene): number {
  return ((c.sourceType << 8) | (c.sourceNum & 0xff) | (c.sinkType << 17) | ((c.sinkNum & 0xff) << 9)) >>> 0;
}

export function unpackConnection(packed: number): { sourceType: number; sourceNum: number; sinkType: number; sinkNum: number } {
  return {
    sourceNum: packed & 0xff,
    sourceType: (packed >> 8) & 1,
    sinkNum: (packed >> 9) & 0xff,
    sinkType: (packed >> 17) & 1,
  };
}

/**
 * Writes one sample per connection into `out` starting at `offset`.
 * RANDOM is drawn once per connection, in connection order, matching
 * feedForward.ts (each wire calls getSensor). Every other sensor is read
 * once per individual and reused, and sensors no wire uses are not read.
 * Neuron-sourced connections are left untouched.
 */
export function fillConnectionSensorSamples(
  world: SimWorld,
  indiv: Indiv,
  connections: readonly Gene[],
  out: Float32Array | Float64Array,
  offset: number,
  cache: Float32Array,
  seen: Uint8Array,
): void {
  seen.fill(0);
  for (let k = 0; k < connections.length; k++) {
    const c = connections[k];
    if (c.sourceType !== SOURCE_SENSOR) continue;
    const s = c.sourceNum;
    if (s === Sensor.RANDOM || !seen[s]) {
      const value = getSensor(world, indiv, s as Sensor);
      if (s !== Sensor.RANDOM) {
        seen[s] = 1;
        cache[s] = value;
      }
      out[offset + k] = value;
    } else {
      out[offset + k] = cache[s];
    }
  }
}

/**
 * JS twin of the compute shader. Mutates driven, unpinned neuron outputs
 * only when the net has at least one action connection — a net with only
 * internal wires keeps the outputs it already has, same as feedForward.ts.
 * `sensorSamples` is aligned with `connections` (see fillConnectionSensorSamples).
 */
export function evaluateNetLikeShader(
  neurons: NeuralNetNeuron[],
  connections: readonly Gene[],
  sensorSamples: ArrayLike<number>,
  sampleOffset = 0,
): Float32Array {
  const actionLevels = new Float32Array(Action.NUM_ACTIONS);
  const acc = new Float32Array(neurons.length);
  let latched = false;

  for (let k = 0; k < connections.length; k++) {
    const c = connections[k];
    if (c.sinkType === SINK_ACTION && !latched) {
      for (let n = 0; n < neurons.length; n++) {
        const neuron = neurons[n];
        if (neuron.driven && !neuron.pinned) neuron.output = Math.tanh(acc[n]);
      }
      latched = true;
    }

    const inputVal = c.sourceType === SOURCE_SENSOR ? sensorSamples[sampleOffset + k] : neurons[c.sourceNum].output;
    const weighted = inputVal * weightAsFloat(c);
    if (c.sinkType === SINK_ACTION) actionLevels[c.sinkNum] += weighted;
    else if (c.sinkNum < acc.length) acc[c.sinkNum] += weighted;
  }

  return actionLevels;
}

/**
 * Feed-forward backend that runs the shader's rules on the CPU.
 * Tests use it as the stand-in for the real WebGPU backend.
 */
export class ShaderLogicBackend implements FeedForwardBackend {
  readonly kind: ComputeBackend = 'gpu';
  private readonly sensorCache = new Float32Array(Sensor.NUM_SENSES);
  private readonly sensorSeen = new Uint8Array(Sensor.NUM_SENSES);

  prepareGeneration(): void {}

  async evaluateStep(world: SimWorld): Promise<Float32Array[]> {
    const results: Float32Array[] = new Array(world.params.population + 1);
    for (let index = 1; index <= world.params.population; index++) {
      const indiv = world.individuals[index];
      if (!indiv?.alive) continue;
      const connections = indiv.nnet.connections;
      // Float64, not Float32: the live GPU upload narrows samples to f32,
      // which is a documented rounding gap. This stand-in stays bit-for-bit
      // with the CPU feed-forward.
      const samples = new Float64Array(connections.length);
      fillConnectionSensorSamples(world, indiv, connections, samples, 0, this.sensorCache, this.sensorSeen);
      results[index] = evaluateNetLikeShader(indiv.nnet.neurons, connections, samples);
    }
    return results;
  }

  dispose(): void {}
}
