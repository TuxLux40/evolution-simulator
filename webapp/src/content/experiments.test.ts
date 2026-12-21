import { describe, expect, it } from 'vitest';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { BarrierType, Challenge, DEFAULT_PARAMS, TerrainType } from '../sim/params';
import { TOPIC_ORDER, type TopicKey } from './topics';
import { tokenizeGlossary } from './glossary';
import {
  EXPERIMENT_CARDS,
  EXPERIMENT_IDS,
  EXPERIMENT_SEED,
  EXPERIMENT_TEXT_FIELDS,
  EXPERIMENT_UI_KEYS,
  experimentTextKey,
  type ExperimentId,
} from './experiments';

const LANGUAGES = ['en', 'de'] as const;

const STRUCTURAL_KEYS = [
  'sizeX',
  'sizeY',
  'population',
  'genomeInitialLength',
  'genomeMaxLength',
  'maxNumberNeurons',
  'deterministic',
  'rngSeed',
] as const;

const BANNED_EN = /\b(lesson|student|teacher|homework|classroom|unlock|assignment|quiz|worksheet)\b/i;
const BANNED_DE = /\b(Unterricht|Schüler|Lehrer|Hausaufgabe|Klassenzimmer|freischalten|Aufgabe|Quiz|Arbeitsblatt)\b/;

function text(language: Language, key: string): string {
  return TRANSLATIONS[language][key] ?? '';
}

function cardById(id: ExperimentId) {
  const card = EXPERIMENT_CARDS.find((item) => item.id === id);
  if (!card) throw new Error(`missing card ${id}`);
  return card;
}

describe('experiment cards', () => {
  it('lists five unordered cards, one per idea, with no unlock chain', () => {
    expect(EXPERIMENT_CARDS.map((card) => card.id)).toEqual([...EXPERIMENT_IDS]);
    expect(new Set(EXPERIMENT_IDS).size).toBe(EXPERIMENT_IDS.length);

    for (const card of EXPERIMENT_CARDS) {
      expect(card).not.toHaveProperty('requires');
      expect(card).not.toHaveProperty('prerequisite');
      expect(card).not.toHaveProperty('unlocks');
      expect(card).not.toHaveProperty('order');
      expect(card.topics.length).toBeGreaterThan(0);
      for (const topic of card.topics) {
        expect(TOPIC_ORDER, topic).toContain(topic);
      }
    }
  });

  it('maps each card to one existing control and a valid setup', () => {
    expect(cardById('mutationRate').topics).toEqual(['mutation']);
    expect(cardById('mutationRate').restarts).toBe(false);
    expect(cardById('mutationRate').setup).toEqual({ pointMutationRate: 0.02 });
    expect(cardById('mutationRate').setup.pointMutationRate).toBeGreaterThan(DEFAULT_PARAMS.pointMutationRate);

    expect(cardById('survivalRule').topics).toEqual(['selectionPressure', 'adaptation']);
    expect(cardById('survivalRule').restarts).toBe(false);
    expect(cardById('survivalRule').setup).toEqual({ challenge: Challenge.CORNER });

    expect(cardById('reproductionSeed').topics).toEqual(['reproduction']);
    expect(cardById('reproductionSeed').restarts).toBe(true);
    expect(cardById('reproductionSeed').setup).toEqual({ deterministic: true, rngSeed: EXPERIMENT_SEED });

    expect(cardById('terrainTemperature').topics).toEqual(['adaptation']);
    expect(cardById('terrainTemperature').restarts).toBe(false);
    expect(cardById('terrainTemperature').setup).toEqual({ terrainType: TerrainType.GRADIENT });

    expect(cardById('barriers').topics).toEqual(['naturalSelection', 'bottleneck']);
    expect(cardById('barriers').restarts).toBe(false);
    expect(cardById('barriers').setup).toEqual({ barrierType: BarrierType.VERTICAL_BAR_CONSTANT });

    for (const card of EXPERIMENT_CARDS) {
      const keys = Object.keys(card.setup);
      const touchesStructural = keys.some((key) => (STRUCTURAL_KEYS as readonly string[]).includes(key));
      expect(touchesStructural, card.id).toBe(card.restarts);
    }
  });

  it('has every card field in English and German, and the shared labels too', () => {
    const experimentKeys = (language: Language) =>
      Object.keys(TRANSLATIONS[language])
        .filter((key) => key.startsWith('experiment.') || key.startsWith('experiments.') || key.startsWith('glossary.'))
        .sort();
    expect(experimentKeys('de')).toEqual(experimentKeys('en'));

    for (const key of EXPERIMENT_UI_KEYS) {
      for (const language of LANGUAGES) {
        const value = text(language, key).trim();
        expect(value, `${language} ${key}`).not.toBe('');
        expect(value, `${language} ${key}`).not.toBe(key);
      }
      expect(text('de', key)).not.toBe(text('en', key));
    }

    expect(text('en', 'experiments.title')).toBe('What if…?');
    expect(text('de', 'experiments.title')).toBe('Was wäre, wenn …?');
    expect(text('en', 'experiments.showExplanation')).toBe('Show explanation');
    expect(text('de', 'experiments.showExplanation')).toBe('Erklärung anzeigen');
    expect(text('en', 'experiments.predict')).toBe('Predict');
    expect(text('de', 'experiments.predict')).toBe('Vermuten');
    expect(text('en', 'experiments.observe')).toBe('Observe');
    expect(text('de', 'experiments.observe')).toBe('Beobachten');
    expect(text('en', 'experiments.explain')).toBe('Explain');
    expect(text('de', 'experiments.explain')).toBe('Erklären');
    expect(text('en', 'glossary.openTopic')).toContain('{topic}');
    expect(text('de', 'glossary.openTopic')).toContain('{topic}');
    expect(text('en', 'glossary.openTopic')).toContain('{term}');
    expect(text('de', 'glossary.openTopic')).toContain('{term}');

    for (const card of EXPERIMENT_CARDS) {
      for (const field of EXPERIMENT_TEXT_FIELDS) {
        const key = experimentTextKey(card.id, field);
        const minimum = field === 'control' || field.startsWith('chip') ? 3 : field.startsWith('predict') ? 15 : field === 'question' ? 20 : 40;
        for (const language of LANGUAGES) {
          const value = text(language, key).trim();
          expect(value, `${language} ${key}`).not.toBe('');
          expect(value, `${language} ${key}`).not.toBe(key);
          expect(value.length, `${language} ${key}`).toBeGreaterThan(minimum);
          const banned = language === 'en' ? BANNED_EN : BANNED_DE;
          expect(value, `${language} ${key}`).not.toMatch(banned);
        }
        // Control names can be the same loanword in both languages ("Terrain").
        if (field !== 'control') expect(text('de', key), key).not.toBe(text('en', key));
      }
    }

    expect(text('en', experimentTextKey('reproductionSeed', 'setup'))).toContain('{seed}');
    expect(text('de', experimentTextKey('reproductionSeed', 'setup'))).toContain('{seed}');
    expect(text('en', 'experiments.intro').toLowerCase()).toContain('challenge');
    expect(text('en', 'experiments.intro').toLowerCase()).toContain('survival');
    expect(text('de', 'experiments.intro')).toContain('Herausforderung');
    expect(text('de', 'experiments.intro')).toContain('Überlebensregel');
  });

  it('points each explanation at one of that card’s topics, in both languages', () => {
    for (const card of EXPERIMENT_CARDS) {
      for (const language of LANGUAGES) {
        const explain = text(language, experimentTextKey(card.id, 'explain'));
        const linked = tokenizeGlossary(explain, language, null).filter((segment) => segment.kind === 'term');
        const topics = new Set(linked.map((segment) => segment.topic));
        const hits = card.topics.filter((topic: TopicKey) => topics.has(topic));
        expect(hits.length, `${language} ${card.id}`).toBeGreaterThan(0);
      }
    }
  });
});
