import { describe, expect, it } from 'vitest';
import { TRANSLATIONS } from '../i18n/translations';
import { TOPIC_FIELDS, TOPIC_ORDER, topicTranslationKey, type TopicKey } from './topics';
import { glossarySegmentText, tokenizeGlossary, type GlossarySegment } from './glossary';

function terms(segments: GlossarySegment[]): GlossarySegment[] {
  return segments.filter((segment) => segment.kind === 'term');
}

describe('glossary tokenizer', () => {
  it('links whole terms in English and keeps the surrounding text', () => {
    const cases: Array<[string, TopicKey]> = [
      ['natural selection', 'naturalSelection'],
      ['genotype', 'genotypePhenotype'],
      ['phenotype', 'genotypePhenotype'],
      ['mutation', 'mutation'],
      ['genetic drift', 'geneticDrift'],
      ['selection pressure', 'selectionPressure'],
      ['bottleneck', 'bottleneck'],
      ['adaptation', 'adaptation'],
      ['neuroevolution', 'neuroevolution'],
      ['stigmergy', 'stigmergy'],
      ['kin selection', 'kinSelection'],
      ['reproduction', 'reproduction'],
    ];

    for (const [term, topic] of cases) {
      const sentence = `See ${term} now.`;
      const segments = tokenizeGlossary(sentence, 'en', null);
      expect(glossarySegmentText(segments), term).toBe(sentence);
      expect(terms(segments), term).toEqual([{ kind: 'term', text: term, topic }]);
    }
  });

  it('links the German equivalents without splitting umlauts or compounds', () => {
    const text = 'Natürliche Selektion formt den Phänotyp.';
    const segments = tokenizeGlossary(text, 'de', null);
    expect(glossarySegmentText(segments)).toBe(text);
    expect(terms(segments).map((segment) => [segment.kind === 'term' ? segment.text : '', segment.kind === 'term' ? segment.topic : ''])).toEqual([
      ['Natürliche Selektion', 'naturalSelection'],
      ['Phänotyp', 'genotypePhenotype'],
    ]);

    const drift = 'Gendrift und Drift.';
    const driftSegments = tokenizeGlossary(drift, 'de', null);
    expect(glossarySegmentText(driftSegments)).toBe(drift);
    expect(terms(driftSegments).map((segment) => (segment.kind === 'term' ? segment.text : ''))).toEqual(['Gendrift', 'Drift']);
    expect(terms(driftSegments).every((segment) => segment.kind === 'term' && segment.topic === 'geneticDrift')).toBe(true);

    const zone = 'Die Fortpflanzungszone ist nicht Fortpflanzung.';
    const zoneSegments = tokenizeGlossary(zone, 'de', null);
    expect(glossarySegmentText(zoneSegments)).toBe(zone);
    expect(terms(zoneSegments).map((segment) => (segment.kind === 'term' ? segment.text : ''))).toEqual(['Fortpflanzung']);
    expect(terms(zoneSegments)[0]).toMatchObject({ topic: 'reproduction' });

    const germanCases: Array<[string, TopicKey]> = [
      ['Genotyp', 'genotypePhenotype'],
      ['Mutation', 'mutation'],
      ['Mutationen', 'mutation'],
      ['Selektionsdruck', 'selectionPressure'],
      ['Populationsengpass', 'bottleneck'],
      ['Engpass', 'bottleneck'],
      ['Anpassung', 'adaptation'],
      ['Neuroevolution', 'neuroevolution'],
      ['Stigmergie', 'stigmergy'],
      ['Verwandtenselektion', 'kinSelection'],
    ];
    for (const [term, topic] of germanCases) {
      const sentence = `Siehe ${term} hier.`;
      const linked = tokenizeGlossary(sentence, 'de', null);
      expect(glossarySegmentText(linked), term).toBe(sentence);
      expect(terms(linked), term).toEqual([{ kind: 'term', text: term, topic }]);
    }
  });

  it('does not match inside a longer word, and keeps phrases in one link', () => {
    expect(terms(tokenizeGlossary('A mutational change.', 'en', null))).toEqual([]);
    expect(terms(tokenizeGlossary('neuroevolutionary ideas', 'en', null))).toEqual([]);
    expect(terms(tokenizeGlossary('One mutation is enough.', 'en', null))).toEqual([{ kind: 'term', text: 'mutation', topic: 'mutation' }]);

    const phrase = 'Genetic drift is not just drift.';
    const segments = tokenizeGlossary(phrase, 'en', null);
    expect(glossarySegmentText(segments)).toBe(phrase);
    expect(terms(segments).map((segment) => (segment.kind === 'term' ? segment.text : ''))).toEqual(['Genetic drift', 'drift']);
    expect(terms(segments).every((segment) => segment.kind === 'term' && segment.topic === 'geneticDrift')).toBe(true);

    const possessive = "Drift's effect is chance.";
    const possessiveSegments = tokenizeGlossary(possessive, 'en', null);
    expect(glossarySegmentText(possessiveSegments)).toBe(possessive);
    expect(terms(possessiveSegments)).toEqual([{ kind: 'term', text: "Drift's", topic: 'geneticDrift' }]);
  });

  it('skips a self-link to the active topic and still links the other terms', () => {
    const text = 'Mutation adds mutation, then natural selection filters it.';
    const segments = tokenizeGlossary(text, 'en', 'mutation');
    expect(glossarySegmentText(segments)).toBe(text);
    expect(terms(segments)).toEqual([{ kind: 'term', text: 'natural selection', topic: 'naturalSelection' }]);

    const german = 'Mutation und natürliche Selektion.';
    const germanSegments = tokenizeGlossary(german, 'de', 'mutation');
    expect(glossarySegmentText(germanSegments)).toBe(german);
    expect(terms(germanSegments)).toEqual([{ kind: 'term', text: 'natürliche Selektion', topic: 'naturalSelection' }]);
  });

  it('does not apply English phrases when the language is German', () => {
    expect(terms(tokenizeGlossary('natural selection', 'de', null))).toEqual([]);
    expect(terms(tokenizeGlossary('Fortpflanzung', 'en', null))).toEqual([]);
  });

  it('leaves HTML tags intact and does not link a term hidden inside a tag', () => {
    const input = 'before <em>mutation</em> after <span title="adaptation">x</span>';
    const segments = tokenizeGlossary(input, 'en', null);
    expect(glossarySegmentText(segments)).toBe(input);
    expect(terms(segments).map((segment) => (segment.kind === 'term' ? segment.text : ''))).toEqual(['mutation']);
    expect(segments.some((segment) => segment.kind === 'text' && segment.text.includes('<em>'))).toBe(true);
    expect(segments.some((segment) => segment.kind === 'text' && segment.text.includes('</em>'))).toBe(true);
    expect(segments.some((segment) => segment.kind === 'text' && segment.text.includes('<span title="adaptation">'))).toBe(true);
  });

  it('preserves every Learn topic string in both languages, and never self-links the open topic', () => {
    for (const language of ['en', 'de'] as const) {
      for (const topic of TOPIC_ORDER) {
        for (const field of TOPIC_FIELDS) {
          if (field === 'title') continue;
          const value = TRANSLATIONS[language][topicTranslationKey(topic, field)] ?? '';
          expect(value, `${language} ${topic} ${field}`).not.toBe('');
          expect(glossarySegmentText(tokenizeGlossary(value, language, null)), `${language} ${topic} ${field}`).toBe(value);
          const self = terms(tokenizeGlossary(value, language, topic));
          expect(glossarySegmentText(tokenizeGlossary(value, language, topic)), `${language} ${topic} ${field}`).toBe(value);
          expect(
            self.every((segment) => segment.kind === 'text' || segment.topic !== topic),
            `${language} ${topic} ${field}`,
          ).toBe(true);
        }
      }
    }

    const englishBody = TRANSLATIONS.en[topicTranslationKey('naturalSelection', 'body')] ?? '';
    const englishLinks = terms(tokenizeGlossary(englishBody, 'en', 'naturalSelection'));
    expect(englishLinks.some((segment) => segment.kind === 'term' && segment.topic === 'reproduction')).toBe(true);
    expect(englishLinks.some((segment) => segment.kind === 'term' && segment.topic === 'naturalSelection')).toBe(false);

    const germanBody = TRANSLATIONS.de[topicTranslationKey('naturalSelection', 'body')] ?? '';
    const germanLinks = terms(tokenizeGlossary(germanBody, 'de', 'naturalSelection'));
    expect(germanLinks.some((segment) => segment.kind === 'term' && segment.topic === 'reproduction')).toBe(true);
    expect(germanLinks.some((segment) => segment.kind === 'term' && segment.topic === 'naturalSelection')).toBe(false);
  });
});
