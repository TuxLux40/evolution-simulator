import { describe, expect, it } from 'vitest';
import { colorDiversity } from '../render/colorFromGenome';
import { Challenge, TerrainType } from '../sim/params';
import {
  HINT_COOLDOWN_MS,
  HINT_DISPLAY_MS,
  HINT_QUIET_MS,
  HINT_TYPE_IDS,
  PARAM_DEBOUNCE_MS,
  boundaryKind,
  detectGenerationEvent,
  emptyParamDebounce,
  initialHintGate,
  noteParamChange,
  observeGenerationSample,
  paramPatchToHintType,
  readyParamCandidate,
  reduceHintGate,
  type GenerationBaseline,
  type GenerationSample,
  type HintCandidate,
  type HintTypeId,
} from './eventHints';

function sample(overrides: Partial<GenerationSample> = {}): GenerationSample {
  return {
    generation: 0,
    simStep: 0,
    historyLength: 0,
    lastSurvivorCount: 0,
    population: 100,
    diversity: 0.95,
    sampleSize: 100,
    ...overrides,
  };
}

function baselineFrom(overrides: Partial<GenerationSample> = {}): GenerationBaseline {
  const seen = observeGenerationSample(null, sample(overrides));
  return seen.baseline;
}

function offer(type: HintTypeId, now: number, vars: Record<string, string | number> = {}) {
  const found = detectGenerationEvent({
    population: 100,
    previousCount: null,
    newCount: type === 'extinctionRestart' ? 0 : 40,
    isFirstCompletedGeneration: type === 'generationSelection',
    previousDiversity: null,
    diversity: 1,
    sampleSize: 100,
  });
  const candidate: HintCandidate = found && found.type === type ? found : { type, topic: 'naturalSelection', messageKey: `hint.${type}`, vars };
  return { type: 'offer' as const, candidate, now };
}

describe('color diversity', () => {
  it('reports 1 for an empty crowd and the unique-color share otherwise', () => {
    expect(colorDiversity([])).toEqual({ diversity: 1, sampleSize: 0 });
    expect(colorDiversity([{ colorHash: 1 }, { colorHash: 1 }, { colorHash: 1 }, { colorHash: 2 }])).toEqual({
      diversity: 0.5,
      sampleSize: 4,
    });
  });
});

describe('generation boundaries', () => {
  it('ignores the first observation, a quiet mid-generation tick, and a history reset', () => {
    const first = observeGenerationSample(null, sample({ simStep: 12, historyLength: 0 }));
    expect(first.candidate).toBeNull();

    const mid = observeGenerationSample(first.baseline, sample({ simStep: 40, historyLength: 0 }));
    expect(mid.candidate).toBeNull();
    expect(boundaryKind(first.baseline, sample({ historyLength: 0, simStep: 0 }))).toBe('none');

    const reset = observeGenerationSample(baselineFrom({ historyLength: 4, generation: 4, simStep: 20, lastSurvivorCount: 30 }), sample({ historyLength: 0, generation: 0, simStep: 0, lastSurvivorCount: 0 }));
    expect(reset.candidate).toBeNull();
  });

  it('names the first finished generation when only some creatures survive', () => {
    const seen = observeGenerationSample(
      baselineFrom({ simStep: 20, historyLength: 0, diversity: 0.99 }),
      sample({ generation: 1, simStep: 2, historyLength: 1, lastSurvivorCount: 40, diversity: 0.2, sampleSize: 100 }),
    );
    expect(seen.candidate).toMatchObject({
      type: 'generationSelection',
      topic: 'naturalSelection',
      messageKey: 'hint.generationSelection',
      vars: { survivors: 40, population: 100, pct: 40 },
    });
  });

  it('stays quiet when everyone survives or the rate barely moves', () => {
    const start = baselineFrom({ generation: 1, simStep: 20, historyLength: 1, lastSurvivorCount: 50 });
    const everyone = observeGenerationSample(start, sample({ generation: 2, simStep: 1, historyLength: 2, lastSurvivorCount: 100 }));
    expect(everyone.candidate).toBeNull();

    const wobble = observeGenerationSample(
      baselineFrom({ generation: 2, simStep: 20, historyLength: 2, lastSurvivorCount: 50 }),
      sample({ generation: 3, simStep: 1, historyLength: 3, lastSurvivorCount: 48 }),
    );
    expect(wobble.candidate).toBeNull();
  });

  it('names a notable survival shift that is not a crash', () => {
    const seen = observeGenerationSample(
      baselineFrom({ generation: 3, simStep: 40, historyLength: 3, lastSurvivorCount: 80 }),
      sample({ generation: 4, simStep: 1, historyLength: 4, lastSurvivorCount: 60 }),
    );
    expect(seen.candidate?.type).toBe('generationSelection');
    expect(seen.candidate?.vars).toMatchObject({ survivors: 60, pct: 60 });
  });

  it('names a sharp drop as a bottleneck and zero survivors as an extinction restart', () => {
    const drop = observeGenerationSample(
      baselineFrom({ generation: 4, simStep: 40, historyLength: 4, lastSurvivorCount: 80, diversity: 0.9 }),
      sample({ generation: 5, simStep: 1, historyLength: 5, lastSurvivorCount: 20, diversity: 0.2 }),
    );
    expect(drop.candidate).toMatchObject({ type: 'bottleneck', topic: 'bottleneck', vars: { survivors: 20, population: 100, pct: 20 } });

    const extinct = observeGenerationSample(
      baselineFrom({ generation: 5, simStep: 40, historyLength: 5, lastSurvivorCount: 20, diversity: 0.8 }),
      sample({ generation: 0, simStep: 1, historyLength: 6, lastSurvivorCount: 0, diversity: 0.99 }),
    );
    expect(extinct.candidate).toMatchObject({ type: 'extinctionRestart', topic: 'bottleneck', messageKey: 'hint.extinctionRestart' });
  });

  it('still notices a generation after the survivor history has stopped growing', () => {
    const seen = observeGenerationSample(
      baselineFrom({ generation: 10, simStep: 290, historyLength: 500, lastSurvivorCount: 40 }),
      sample({ generation: 11, simStep: 3, historyLength: 500, lastSurvivorCount: 25 }),
    );
    expect(seen.candidate?.type).toBe('generationSelection');
  });

  it('notices a repeated extinction while the world is already back at generation 0', () => {
    const seen = observeGenerationSample(
      baselineFrom({ generation: 0, simStep: 280, historyLength: 500, lastSurvivorCount: 0 }),
      sample({ generation: 0, simStep: 4, historyLength: 500, lastSurvivorCount: 0 }),
    );
    expect(boundaryKind(baselineFrom({ generation: 0, simStep: 280, historyLength: 500, lastSurvivorCount: 0 }), sample({ generation: 0, simStep: 4, historyLength: 500, lastSurvivorCount: 0 }))).toBe('scored');
    expect(seen.candidate?.type).toBe('extinctionRestart');
  });

  it('names a drop in color diversity when survival itself is steady', () => {
    const seen = observeGenerationSample(
      baselineFrom({ generation: 6, simStep: 40, historyLength: 6, lastSurvivorCount: 40, diversity: 0.9, sampleSize: 100 }),
      sample({ generation: 7, simStep: 2, historyLength: 7, lastSurvivorCount: 40, diversity: 0.3, sampleSize: 100 }),
    );
    expect(seen.candidate).toMatchObject({ type: 'geneticConvergence', topic: 'geneticDrift', messageKey: 'hint.geneticConvergence' });
  });

  it('does not call a tiny or still-varied crowd converged', () => {
    expect(
      detectGenerationEvent({
        population: 100,
        previousCount: 40,
        newCount: 40,
        isFirstCompletedGeneration: false,
        previousDiversity: 0.9,
        diversity: 0.3,
        diversitySampleSize: 10,
      }),
    ).toBeNull();

    expect(
      detectGenerationEvent({
        population: 100,
        previousCount: 40,
        newCount: 40,
        isFirstCompletedGeneration: false,
        previousDiversity: 0.95,
        diversity: 0.8,
        diversitySampleSize: 100,
      }),
    ).toBeNull();
  });
});

describe('parameter edits', () => {
  it('maps the watched controls and ignores the rest', () => {
    expect(paramPatchToHintType({ challenge: Challenge.CORNER })).toBe('ruleChallenge');
    expect(paramPatchToHintType({ barrierType: 1 })).toBe('ruleBarrier');
    expect(paramPatchToHintType({ terrainType: TerrainType.HOT_PATCH_CENTER })).toBe('ruleTerrain');
    expect(paramPatchToHintType({ sexualReproduction: false })).toBe('ruleReproduction');
    expect(paramPatchToHintType({ pointMutationRate: 0.01 })).toBe('ruleMutation');
    expect(paramPatchToHintType({ geneInsertionDeletionRate: 0.001 })).toBe('ruleMutation');
    expect(paramPatchToHintType({ stepsPerFrame: 4, population: 50 })).toBeNull();
    expect(paramPatchToHintType({ challenge: Challenge.CIRCLE, pointMutationRate: 0.2 })).toBe('ruleChallenge');
  });

  it('waits until the edits stop, and keeps only the latest control', () => {
    let state = noteParamChange(emptyParamDebounce(), 'ruleMutation', 0);
    state = noteParamChange(state, 'ruleMutation', 400);
    expect(readyParamCandidate(state, 400 + PARAM_DEBOUNCE_MS - 1).candidate).toBeNull();

    state = noteParamChange(state, 'ruleChallenge', 500);
    const tooSoon = readyParamCandidate(state, 500 + PARAM_DEBOUNCE_MS - 1);
    expect(tooSoon.candidate).toBeNull();
    expect(tooSoon.state.pending).toBe('ruleChallenge');

    const ready = readyParamCandidate(state, 500 + PARAM_DEBOUNCE_MS);
    expect(ready.candidate).toMatchObject({ type: 'ruleChallenge', topic: 'selectionPressure', messageKey: 'hint.ruleChallenge' });
    expect(ready.state.pending).toBeNull();
  });
});

describe('hint gate', () => {
  it('shows one hint, then blocks that type until its cooldown ends', () => {
    let state = initialHintGate();
    state = reduceHintGate(state, offer('generationSelection', 0));
    expect(state.visible?.type).toBe('generationSelection');

    state = reduceHintGate(state, offer('bottleneck', 1_000));
    expect(state.visible?.type).toBe('generationSelection');

    state = reduceHintGate(state, { type: 'tick', now: HINT_DISPLAY_MS });
    expect(state.visible).toBeNull();
    expect(state.dismissed).toEqual([]);

    state = reduceHintGate(state, offer('generationSelection', HINT_DISPLAY_MS + HINT_QUIET_MS));
    expect(state.visible).toBeNull();

    state = reduceHintGate(state, offer('generationSelection', HINT_COOLDOWN_MS.generationSelection));
    expect(state.visible?.type).toBe('generationSelection');
  });

  it('remembers a dismissed type and still allows a different one after the quiet gap', () => {
    let state = reduceHintGate(initialHintGate(), offer('generationSelection', 0));
    state = reduceHintGate(state, { type: 'dismiss', now: 1_000 });
    expect(state.visible).toBeNull();
    expect(state.dismissed).toEqual(['generationSelection']);

    state = reduceHintGate(state, offer('generationSelection', 100_000));
    expect(state.visible).toBeNull();

    state = reduceHintGate(state, offer('bottleneck', 1_000 + HINT_QUIET_MS - 1));
    expect(state.visible).toBeNull();

    state = reduceHintGate(state, offer('bottleneck', 1_000 + HINT_QUIET_MS));
    expect(state.visible?.type).toBe('bottleneck');
  });

  it('drops offers while muted, without dismissing them or starting a cooldown', () => {
    let state = reduceHintGate(initialHintGate(), offer('ruleChallenge', 0));
    state = reduceHintGate(state, { type: 'setMuted', muted: true });
    expect(state.visible).toBeNull();
    expect(state.muted).toBe(true);
    expect(state.dismissed).toEqual([]);

    state = reduceHintGate(state, offer('extinctionRestart', 5_000));
    expect(state.visible).toBeNull();
    expect(state.cooldownUntil.extinctionRestart).toBeUndefined();

    state = reduceHintGate(state, { type: 'setMuted', muted: false });
    state = reduceHintGate(state, offer('extinctionRestart', 5_001));
    expect(state.visible?.type).toBe('extinctionRestart');
  });

  it('does not let a mute erase a dismissal that already happened', () => {
    let state = reduceHintGate(initialHintGate(), offer('ruleMutation', 0));
    state = reduceHintGate(state, { type: 'dismiss', now: 100 });
    state = reduceHintGate(state, { type: 'setMuted', muted: true });
    state = reduceHintGate(state, { type: 'setMuted', muted: false });
    state = reduceHintGate(state, offer('ruleMutation', HINT_QUIET_MS + 10_000));
    expect(state.visible).toBeNull();
    expect(state.dismissed).toContain('ruleMutation');
  });

  it('covers every hint type with a cooldown', () => {
    expect(Object.keys(HINT_COOLDOWN_MS).sort()).toEqual([...HINT_TYPE_IDS].sort());
  });
});
