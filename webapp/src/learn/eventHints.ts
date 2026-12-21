// Notices notable moments in numbers the simulation already publishes
// (survivor counts, generation clock, render colors) and in parameter edits.
// It does not step the world, score survival, or touch CPU/GPU evaluation.

import type { TopicKey } from '../content/topics';
import type { SimParams } from '../sim/params';

export const HINT_TYPE_IDS = [
  'generationSelection',
  'bottleneck',
  'extinctionRestart',
  'ruleChallenge',
  'ruleMutation',
  'ruleReproduction',
  'ruleTerrain',
  'ruleBarrier',
  'geneticConvergence',
] as const;

export type HintTypeId = (typeof HINT_TYPE_IDS)[number];

const HINT_TYPE_SET: ReadonlySet<string> = new Set(HINT_TYPE_IDS);

export function isHintTypeId(value: string): value is HintTypeId {
  return HINT_TYPE_SET.has(value);
}

const HINT_TOPIC: Record<HintTypeId, TopicKey> = {
  generationSelection: 'naturalSelection',
  bottleneck: 'bottleneck',
  extinctionRestart: 'bottleneck',
  ruleChallenge: 'selectionPressure',
  ruleMutation: 'mutation',
  ruleReproduction: 'reproduction',
  ruleTerrain: 'adaptation',
  ruleBarrier: 'selectionPressure',
  geneticConvergence: 'geneticDrift',
};

export function hintMessageKey(type: HintTypeId): string {
  return `hint.${type}`;
}

export interface HintCandidate {
  type: HintTypeId;
  topic: TopicKey;
  messageKey: string;
  vars: Record<string, string | number>;
}

function candidate(type: HintTypeId, vars: Record<string, string | number> = {}): HintCandidate {
  return { type, topic: HINT_TOPIC[type], messageKey: hintMessageKey(type), vars };
}

/** A survival-rate change of this many percentage points is worth naming. */
export const SELECTION_SHIFT_POINTS = 15;
/** Survivors at or under this share of the population can count as a bottleneck. */
export const BOTTLENECK_REMAINING_PERCENT = 30;
/** How small the previous survivor count must be before a drop is just noise. */
export const BOTTLENECK_MIN_PREVIOUS = 8;
/** Unique-color share at or below this, after a real drop, counts as convergence. */
export const CONVERGENCE_MAX_DIVERSITY = 0.4;
export const CONVERGENCE_MIN_DROP = 0.18;
export const CONVERGENCE_MIN_SAMPLE = 24;

/** How long a shown hint stays up before it steps aside on its own. */
export const HINT_DISPLAY_MS = 16_000;
/** Quiet gap after a hint leaves, so the next one does not pile on immediately. */
export const HINT_QUIET_MS = 5_000;
/** Wait until a slider or menu stops moving before naming that edit. */
export const PARAM_DEBOUNCE_MS = 700;

export const HINT_COOLDOWN_MS: Record<HintTypeId, number> = {
  generationSelection: 45_000,
  bottleneck: 30_000,
  extinctionRestart: 20_000,
  ruleChallenge: 10_000,
  ruleMutation: 10_000,
  ruleReproduction: 10_000,
  ruleTerrain: 10_000,
  ruleBarrier: 10_000,
  geneticConvergence: 60_000,
};

export interface GenerationSample {
  generation: number;
  simStep: number;
  historyLength: number;
  lastSurvivorCount: number;
  population: number;
  diversity: number;
  sampleSize: number;
}

export interface GenerationBaseline {
  generation: number;
  simStep: number;
  historyLength: number;
  lastSurvivorCount: number;
  diversity: number;
  sampleSize: number;
}

export type BoundaryKind = 'none' | 'reset' | 'scored';

/**
 * A scored generation pushes survivor history and usually advances `generation`.
 * History is capped at 500 entries, so a stuck length plus a generation change,
 * or a step-counter wrap while still on generation 0 (a repeated extinction),
 * also counts. A shrinking history is a user reset, not an event to narrate.
 */
export function boundaryKind(previous: GenerationBaseline, sample: GenerationSample): BoundaryKind {
  if (sample.historyLength < previous.historyLength) return 'reset';
  if (sample.historyLength > previous.historyLength) return 'scored';
  if (sample.generation !== previous.generation) return 'scored';
  const stepWrapped = sample.simStep < previous.simStep;
  if (stepWrapped && sample.historyLength > 0 && sample.generation === 0) return 'scored';
  return 'none';
}

export function isConvergence(previousDiversity: number | null, diversity: number, sampleSize: number): boolean {
  if (previousDiversity === null) return false;
  if (sampleSize < CONVERGENCE_MIN_SAMPLE) return false;
  if (diversity > CONVERGENCE_MAX_DIVERSITY) return false;
  return previousDiversity - diversity >= CONVERGENCE_MIN_DROP - 1e-9;
}

function percent(count: number, population: number): number {
  return Math.round((count * 100) / population);
}

function isSharpDrop(previousCount: number, newCount: number, population: number): boolean {
  if (previousCount < BOTTLENECK_MIN_PREVIOUS) return false;
  if (newCount * 2 > previousCount) return false;
  if (newCount * 100 > population * BOTTLENECK_REMAINING_PERCENT) return false;
  return true;
}

function isNotableSelectionShift(previousCount: number, newCount: number, population: number): boolean {
  if (newCount >= population) return false;
  const deltaPoints = (Math.abs(newCount - previousCount) * 100) / population;
  return deltaPoints >= SELECTION_SHIFT_POINTS;
}

export interface GenerationEventInput {
  population: number;
  previousCount: number | null;
  newCount: number;
  isFirstCompletedGeneration: boolean;
  previousDiversity: number | null;
  diversity: number;
  diversitySampleSize: number;
}

/**
 * Priority when one generation boundary could match more than one story:
 * extinction, then a sharp drop, then colors collapsing, then an ordinary
 * "only some survived" moment. The first completed generation prefers the
 * selection story so the opening of a run is named even if colors also shift.
 */
export function detectGenerationEvent(input: GenerationEventInput): HintCandidate | null {
  if (!(input.population > 0) || input.newCount < 0) return null;

  if (input.newCount === 0) {
    return candidate('extinctionRestart');
  }

  const counts = { survivors: input.newCount, population: input.population, pct: percent(input.newCount, input.population) };

  if (input.previousCount !== null && isSharpDrop(input.previousCount, input.newCount, input.population)) {
    return candidate('bottleneck', counts);
  }

  const converged = isConvergence(input.previousDiversity, input.diversity, input.diversitySampleSize);
  if (converged && !input.isFirstCompletedGeneration) {
    return candidate('geneticConvergence');
  }

  const subset = input.newCount < input.population;
  const first = input.isFirstCompletedGeneration && subset;
  const shift = input.previousCount !== null && isNotableSelectionShift(input.previousCount, input.newCount, input.population);
  if (first || shift) return candidate('generationSelection', counts);

  return null;
}

export function observeGenerationSample(
  previous: GenerationBaseline | null,
  sample: GenerationSample,
): { baseline: GenerationBaseline; candidate: HintCandidate | null } {
  const baseline: GenerationBaseline = {
    generation: sample.generation,
    simStep: sample.simStep,
    historyLength: sample.historyLength,
    lastSurvivorCount: sample.lastSurvivorCount,
    diversity: sample.diversity,
    sampleSize: sample.sampleSize,
  };
  if (!previous) return { baseline, candidate: null };

  const kind = boundaryKind(previous, sample);
  if (kind !== 'scored') return { baseline, candidate: null };

  const isFirst = previous.historyLength === 0 && sample.historyLength > 0;
  const candidateEvent = detectGenerationEvent({
    population: sample.population,
    previousCount: isFirst ? null : previous.lastSurvivorCount,
    newCount: sample.lastSurvivorCount,
    isFirstCompletedGeneration: isFirst,
    previousDiversity: previous.sampleSize >= CONVERGENCE_MIN_SAMPLE ? previous.diversity : null,
    diversity: sample.diversity,
    diversitySampleSize: sample.sampleSize,
  });
  return { baseline, candidate: candidateEvent };
}

const PARAM_TO_HINT: readonly (readonly [keyof SimParams, HintTypeId])[] = [
  ['challenge', 'ruleChallenge'],
  ['barrierType', 'ruleBarrier'],
  ['terrainType', 'ruleTerrain'],
  ['sexualReproduction', 'ruleReproduction'],
  ['pointMutationRate', 'ruleMutation'],
  ['geneInsertionDeletionRate', 'ruleMutation'],
];

/** Which hint, if any, a live parameter edit should offer once it settles. */
export function paramPatchToHintType(patch: Partial<SimParams>): HintTypeId | null {
  for (const [key, type] of PARAM_TO_HINT) {
    if (patch[key] !== undefined) return type;
  }
  return null;
}

export function paramPatchToCandidate(patch: Partial<SimParams>): HintCandidate | null {
  const type = paramPatchToHintType(patch);
  return type === null ? null : candidate(type);
}

export interface ParamDebounceState {
  pending: HintTypeId | null;
  since: number;
}

export function emptyParamDebounce(): ParamDebounceState {
  return { pending: null, since: 0 };
}

/** Each new edit of a watched control restarts the wait, so a dragged slider fires once. */
export function noteParamChange(state: ParamDebounceState, type: HintTypeId | null, now: number): ParamDebounceState {
  if (type === null) return state;
  return { pending: type, since: now };
}

export function readyParamCandidate(
  state: ParamDebounceState,
  now: number,
  debounceMs: number = PARAM_DEBOUNCE_MS,
): { state: ParamDebounceState; candidate: HintCandidate | null } {
  if (state.pending === null) return { state, candidate: null };
  if (now - state.since < debounceMs) return { state, candidate: null };
  return { state: emptyParamDebounce(), candidate: candidate(state.pending) };
}

export interface VisibleHint {
  type: HintTypeId;
  topic: TopicKey;
  messageKey: string;
  vars: Record<string, string | number>;
  openedAt: number;
}

export interface HintGateState {
  muted: boolean;
  dismissed: readonly HintTypeId[];
  cooldownUntil: Partial<Record<HintTypeId, number>>;
  quietUntil: number;
  visible: VisibleHint | null;
}

export function initialHintGate(muted = false, dismissed: readonly HintTypeId[] = []): HintGateState {
  return { muted, dismissed: [...dismissed], cooldownUntil: {}, quietUntil: 0, visible: null };
}

export type HintGateAction =
  | { type: 'offer'; candidate: HintCandidate; now: number }
  | { type: 'dismiss'; now: number }
  | { type: 'tick'; now: number }
  | { type: 'setMuted'; muted: boolean };

function expireIfNeeded(state: HintGateState, now: number): HintGateState {
  if (!state.visible) return state;
  if (now < state.visible.openedAt + HINT_DISPLAY_MS) return state;
  return {
    ...state,
    visible: null,
    quietUntil: state.visible.openedAt + HINT_DISPLAY_MS + HINT_QUIET_MS,
  };
}

/**
 * One hint at a time. A dismissed type stays quiet for the rest of the gate's
 * life (the session, in the UI). Other types still come through after a short
 * quiet gap. Mute drops offers and clears whatever is on screen, without
 * marking those types dismissed.
 */
export function reduceHintGate(state: HintGateState, action: HintGateAction): HintGateState {
  switch (action.type) {
    case 'offer': {
      const current = expireIfNeeded(state, action.now);
      if (current.muted) return current;
      if (current.dismissed.includes(action.candidate.type)) return current;
      const until = current.cooldownUntil[action.candidate.type] ?? 0;
      if (action.now < until) return current;
      if (current.visible) return current;
      if (action.now < current.quietUntil) return current;
      return {
        ...current,
        visible: {
          type: action.candidate.type,
          topic: action.candidate.topic,
          messageKey: action.candidate.messageKey,
          vars: action.candidate.vars,
          openedAt: action.now,
        },
        cooldownUntil: {
          ...current.cooldownUntil,
          [action.candidate.type]: action.now + HINT_COOLDOWN_MS[action.candidate.type],
        },
      };
    }
    case 'dismiss': {
      if (!state.visible) return state;
      const type = state.visible.type;
      const dismissed = state.dismissed.includes(type) ? state.dismissed : [...state.dismissed, type];
      return {
        ...state,
        dismissed,
        visible: null,
        quietUntil: action.now + HINT_QUIET_MS,
      };
    }
    case 'tick':
      return expireIfNeeded(state, action.now);
    case 'setMuted': {
      if (action.muted) {
        if (state.muted && state.visible === null) return state;
        return { ...state, muted: true, visible: null };
      }
      if (!state.muted) return state;
      return { ...state, muted: false };
    }
    default: {
      const neverAction: never = action;
      throw new Error(`Unhandled hint action: ${JSON.stringify(neverAction)}`);
    }
  }
}
