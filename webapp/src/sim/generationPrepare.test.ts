import { describe, expect, it } from 'vitest';
import { CpuFeedForwardBackend, type FeedForwardBackend } from './backend';
import { SimulationEngine } from './engine';
import { DEFAULT_PARAMS, type SimParams } from './params';
import type { ComputeBackend } from './params';
import type { SimWorld } from './world';

const tiny: SimParams = {
  ...DEFAULT_PARAMS,
  sizeX: 8,
  sizeY: 8,
  population: 4,
  stepsPerGeneration: 1,
  genomeInitialLength: 0,
  maxNumberNeurons: 2,
  deterministic: true,
  rngSeed: 1,
  killEnable: false,
  killUsesTrueRng: false,
  maxGenerations: 0,
};

async function nextTurn(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

class CountingBackend extends CpuFeedForwardBackend {
  prepares = 0;

  override prepareGeneration(): void {
    this.prepares += 1;
  }
}

class GateBackend implements FeedForwardBackend {
  readonly kind: ComputeBackend = 'cpu';
  prepares = 0;
  evals = 0;
  evalsWhilePreparing = 0;
  preparing = false;
  private releaseCurrent: (() => void) | null = null;

  prepareGeneration(): Promise<void> {
    this.prepares += 1;
    this.preparing = true;
    return new Promise((resolve) => {
      this.releaseCurrent = () => {
        this.preparing = false;
        this.releaseCurrent = null;
        resolve();
      };
    });
  }

  release(): void {
    this.releaseCurrent?.();
  }

  async evaluateStep(): Promise<Float32Array[]> {
    if (this.preparing) this.evalsWhilePreparing += 1;
    this.evals += 1;
    return [];
  }

  dispose(): void {}
}

describe('generation prepare', () => {
  it('prepares once per new population, including after a total die-off', async () => {
    const backend = new CountingBackend();
    const engine = new SimulationEngine(tiny, backend);
    expect(backend.prepares).toBe(1);
    await engine.stepOnce();
    await engine.stepOnce();
    // constructor + end of step 1 + end of step 2. A die-off used to prepare twice.
    expect(backend.prepares).toBe(3);
  });

  it('does not step while a generation rebuild is still in progress', async () => {
    const backend = new GateBackend();
    const engine = new SimulationEngine(tiny, backend);
    expect(backend.prepares).toBe(1);
    expect(backend.evals).toBe(0);

    const step1 = engine.stepOnce();
    await nextTurn();
    expect(backend.evals).toBe(0);

    backend.release();
    for (let i = 0; i < 20 && !(backend.evals === 1 && backend.prepares === 2 && backend.preparing); i++) await nextTurn();
    expect(backend.evals).toBe(1);
    expect(backend.prepares).toBe(2);
    expect(backend.preparing).toBe(true);

    const step2 = engine.stepOnce();
    await nextTurn();
    expect(backend.evals).toBe(1);
    expect(backend.evalsWhilePreparing).toBe(0);

    backend.release();
    for (let i = 0; i < 20 && !(backend.evals === 2 && backend.prepares === 3 && backend.preparing); i++) await nextTurn();
    expect(backend.evals).toBe(2);
    expect(backend.prepares).toBe(3);
    expect(backend.evalsWhilePreparing).toBe(0);

    backend.release();
    await step1;
    await step2;
    expect(backend.evalsWhilePreparing).toBe(0);
    expect(backend.prepares).toBe(3);
  });

  it('serializes a second step behind an in-flight one', async () => {
    let releaseEval: () => void = () => {};
    const evals: number[] = [];
    const backend: FeedForwardBackend = {
      kind: 'cpu',
      prepareGeneration() {},
      evaluateStep(_world: SimWorld) {
        evals.push(evals.length + 1);
        return new Promise((resolve) => {
          releaseEval = () => resolve([]);
        });
      },
      dispose() {},
    };
    const engine = new SimulationEngine({ ...tiny, stepsPerGeneration: 10 }, backend);
    const first = engine.stepOnce();
    const second = engine.stepOnce();
    await nextTurn();
    expect(evals).toEqual([1]);
    releaseEval();
    await nextTurn();
    expect(evals).toEqual([1, 2]);
    releaseEval();
    await first;
    await second;
  });
});
