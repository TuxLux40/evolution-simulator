import { describe, expect, it } from 'vitest';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { HINT_TYPE_IDS, hintMessageKey } from '../learn/eventHints';
import { LEARNING_SOURCES } from './sources';
import { MISCONCEPTION_THEMES, TOPIC_FIELDS, TOPIC_MISCONCEPTION, TOPIC_ORDER, topicTranslationKey, type TopicKey } from './topics';

const REQUIRED_SOURCE_URLS = [
  'https://uol.de/ulrich-kattmann/schwerpunkte/didaktische-rekonstruktion',
  'https://www.leibniz-ipn.de/de/forschen/projekte/evoprime',
  'https://www.spektrum.de/lexikon/biologie/evolution/23154',
  'https://www.pearson.de/campbell-biologie-9783868944518',
  'https://link.springer.com/book/10.1007/978-3-642-32836-7',
  'https://de.serlo.org/biologie/23402/evolutionsbiologie',
];

function text(language: Language, key: string): string {
  return TRANSLATIONS[language][key] ?? '';
}

describe('learn topic copy', () => {
  it('gives every topic an English and a German string for each field, including biology and misconception', () => {
    for (const topic of TOPIC_ORDER) {
      for (const field of TOPIC_FIELDS) {
        const key = topicTranslationKey(topic, field);
        const minimum = field === 'title' ? 3 : field === 'tagline' ? 15 : 80;
        for (const language of ['en', 'de'] as const) {
          const value = text(language, key).trim();
          expect(value, `${language} ${key}`).not.toBe('');
          expect(value, `${language} ${key}`).not.toBe(key);
          expect(value.length, `${language} ${key}`).toBeGreaterThan(minimum);
        }
        if (field === 'realBiology' || field === 'misconception') {
          expect(text('de', key), key).not.toBe(text('en', key));
        }
      }
    }
  });

  it('tags every topic with a misconception and uses each theme at least once', () => {
    expect(Object.keys(TOPIC_MISCONCEPTION).sort()).toEqual([...TOPIC_ORDER].sort());
    const used = new Set(TOPIC_ORDER.map((topic) => TOPIC_MISCONCEPTION[topic]));
    for (const theme of MISCONCEPTION_THEMES) expect(used.has(theme), theme).toBe(true);
  });

  it('mentions the named mix-ups in plain language in both languages', () => {
    const combined = (language: Language) => TOPIC_ORDER.map((topic: TopicKey) => text(language, topicTranslationKey(topic, 'misconception'))).join('\n');
    const english = combined('en');
    const german = combined('de');

    expect(english).toMatch(/want|goal|aim/i);
    expect(english).toMatch(/inherit/i);
    expect(english).toMatch(/population/i);
    expect(english).toMatch(/fixed type/i);
    expect(english).toMatch(/ladder/i);

    expect(german).toMatch(/wollen|Ziel/);
    expect(german).toMatch(/vererb/);
    expect(german).toMatch(/Population/);
    expect(german).toMatch(/festen Typ/);
    expect(german).toMatch(/Leiter/);
  });

  it('ships hint and source labels in both languages', () => {
    const learnAndHint = (language: Language) =>
      Object.keys(TRANSLATIONS[language])
        .filter((key) => key.startsWith('hint.') || key.startsWith('learn.'))
        .sort();

    expect(learnAndHint('de')).toEqual(learnAndHint('en'));

    for (const type of HINT_TYPE_IDS) {
      const key = hintMessageKey(type);
      expect(text('en', key).trim().length).toBeGreaterThan(40);
      expect(text('de', key).trim().length).toBeGreaterThan(40);
      expect(text('de', key)).not.toBe(text('en', key));
    }

    for (const source of LEARNING_SOURCES) {
      expect(source.href.startsWith('https://')).toBe(true);
      expect(text('en', source.labelKey).trim()).not.toBe('');
      expect(text('de', source.labelKey).trim()).not.toBe('');
      expect(text('de', source.labelKey)).not.toBe(text('en', source.labelKey));
    }

    const hrefs = LEARNING_SOURCES.map((source) => source.href);
    for (const url of REQUIRED_SOURCE_URLS) expect(hrefs).toContain(url);
  });
});
