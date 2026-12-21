import { BarrierType, Challenge, TerrainType, type SimParams } from '../sim/params';
import type { TopicKey } from './topics';

/**
 * Optional "What if…?" cards. Nothing here is required, ordered, or locked.
 *
 * Source note (not shown in the UI): the three-part shape is Predict, Observe,
 * Explain. The sentences are original. Biology claims follow the same check
 * as the Learn panel (see sources.ts): mutation is a copying accident, the
 * survival rule is this program's pass-or-fail check, sexual reproduction here
 * is a splice of two gene lists, temperature only changes step speed, and a
 * restart after zero survivors is a program rule. No text is copied from the
 * linked references.
 */

export const EXPERIMENT_SEED = 48151623;

export const EXPERIMENT_IDS = ['mutationRate', 'survivalRule', 'reproductionSeed', 'terrainTemperature', 'barriers'] as const;

export type ExperimentId = (typeof EXPERIMENT_IDS)[number];

export const EXPERIMENT_TEXT_FIELDS = ['question', 'setup', 'control', 'predict1', 'predict2', 'chip1', 'chip2', 'chip3', 'observe', 'explain'] as const;

export type ExperimentTextField = (typeof EXPERIMENT_TEXT_FIELDS)[number];

export const EXPERIMENT_UI_KEYS = [
  'experiments.title',
  'experiments.intro',
  'experiments.trySetup',
  'experiments.predict',
  'experiments.observe',
  'experiments.explain',
  'experiments.showExplanation',
  'experiments.hideExplanation',
  'experiments.notScored',
  'experiments.controlLabel',
  'experiments.related',
  'experiments.guesses',
  'glossary.openTopic',
] as const;

export function experimentTextKey(id: ExperimentId, field: ExperimentTextField): string {
  return `experiment.${id}.${field}`;
}

export interface ExperimentCardDefinition {
  id: ExperimentId;
  /** Learn topics named by this card. */
  topics: readonly TopicKey[];
  /**
   * Applied by "Try this setup". The person can change every control afterward.
   * `restarts` is true only when the setup includes a new seed, because a seed
   * takes effect when the world starts over.
   */
  setup: Partial<SimParams>;
  restarts: boolean;
}

export const EXPERIMENT_CARDS: readonly ExperimentCardDefinition[] = [
  {
    id: 'mutationRate',
    topics: ['mutation'],
    setup: { pointMutationRate: 0.02 },
    restarts: false,
  },
  {
    id: 'survivalRule',
    topics: ['selectionPressure', 'adaptation'],
    setup: { challenge: Challenge.CORNER },
    restarts: false,
  },
  {
    id: 'reproductionSeed',
    topics: ['reproduction'],
    setup: { deterministic: true, rngSeed: EXPERIMENT_SEED },
    restarts: true,
  },
  {
    id: 'terrainTemperature',
    topics: ['adaptation'],
    setup: { terrainType: TerrainType.GRADIENT },
    restarts: false,
  },
  {
    id: 'barriers',
    topics: ['naturalSelection', 'bottleneck'],
    setup: { barrierType: BarrierType.VERTICAL_BAR_CONSTANT },
    restarts: false,
  },
];
