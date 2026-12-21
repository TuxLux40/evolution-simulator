export const TOPIC_ORDER = [
  'naturalSelection',
  'genotypePhenotype',
  'mutation',
  'reproduction',
  'selectionPressure',
  'geneticDrift',
  'neuroevolution',
  'stigmergy',
  'kinSelection',
  'adaptation',
  'bottleneck',
] as const;

export type TopicKey = (typeof TOPIC_ORDER)[number];

/** Everyday mix-ups the Learn callouts name. Population is listed beside the four in the spec. */
export const MISCONCEPTION_THEMES = ['teleology', 'lamarckism', 'population', 'fixedTypes', 'ladder'] as const;

export type MisconceptionTheme = (typeof MISCONCEPTION_THEMES)[number];

/**
 * Which mix-up that topic's callout is written against.
 * The words themselves live in the translation catalog.
 */
export const TOPIC_MISCONCEPTION: Record<TopicKey, MisconceptionTheme> = {
  naturalSelection: 'teleology',
  genotypePhenotype: 'lamarckism',
  mutation: 'teleology',
  reproduction: 'population',
  selectionPressure: 'ladder',
  geneticDrift: 'fixedTypes',
  neuroevolution: 'lamarckism',
  stigmergy: 'teleology',
  kinSelection: 'teleology',
  adaptation: 'population',
  bottleneck: 'ladder',
};

export const TOPIC_FIELDS = ['title', 'tagline', 'body', 'inSim', 'realBiology', 'misconception'] as const;

export type TopicField = (typeof TOPIC_FIELDS)[number];

export function topicTranslationKey(topic: TopicKey, field: TopicField): string {
  return `topic.${topic}.${field}`;
}
