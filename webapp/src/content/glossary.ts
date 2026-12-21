import type { TopicKey } from './topics';
import type { Language } from '../i18n/translations';

/**
 * Inline terms that open a Learn topic.
 *
 * Match whole words only (letters, plus an apostrophe so "Drift's" stays one
 * token). Longer phrases win, so "natural selection" is not split into a
 * shorter word. Text inside an HTML tag is left untouched.
 * The active topic is returned as plain text so a page does not link to itself.
 */

interface GlossaryPhrase {
  phrase: string;
  topic: TopicKey;
}

const ENGLISH_PHRASES: Array<[string, TopicKey]> = [
  ['population bottlenecks', 'bottleneck'],
  ['population bottleneck', 'bottleneck'],
  ['natural selection', 'naturalSelection'],
  ['selection pressure', 'selectionPressure'],
  ['genetic drift', 'geneticDrift'],
  ['kin selection', 'kinSelection'],
  ['neuroevolution', 'neuroevolution'],
  ['stigmergy', 'stigmergy'],
  ['genotypes', 'genotypePhenotype'],
  ['phenotypes', 'genotypePhenotype'],
  ['genotype', 'genotypePhenotype'],
  ['phenotype', 'genotypePhenotype'],
  ['mutations', 'mutation'],
  ['mutation', 'mutation'],
  ['adaptations', 'adaptation'],
  ['adaptation', 'adaptation'],
  ['bottlenecks', 'bottleneck'],
  ['bottleneck', 'bottleneck'],
  ['reproduction', 'reproduction'],
  ["drift's", 'geneticDrift'],
  ['drift’s', 'geneticDrift'],
  ['drift', 'geneticDrift'],
];

const GERMAN_PHRASES: Array<[string, TopicKey]> = [
  ['populationsengpässe', 'bottleneck'],
  ['populationsengpass', 'bottleneck'],
  ['verwandtenselektion', 'kinSelection'],
  ['natürliche selektion', 'naturalSelection'],
  ['selektionsdruck', 'selectionPressure'],
  ['neuroevolution', 'neuroevolution'],
  ['fortpflanzung', 'reproduction'],
  ['stigmergie', 'stigmergy'],
  ['phänotypen', 'genotypePhenotype'],
  ['genotypen', 'genotypePhenotype'],
  ['mutationen', 'mutation'],
  ['anpassungen', 'adaptation'],
  ['phänotyp', 'genotypePhenotype'],
  ['genotyp', 'genotypePhenotype'],
  ['mutation', 'mutation'],
  ['anpassung', 'adaptation'],
  ['gendrift', 'geneticDrift'],
  ['engpässe', 'bottleneck'],
  ['engpass', 'bottleneck'],
  ['drift', 'geneticDrift'],
];

function compile(entries: Array<[string, TopicKey]>): GlossaryPhrase[] {
  return entries
    .map(([phrase, topic]) => ({ phrase: phrase.toLowerCase(), topic }))
    .sort((a, b) => b.phrase.length - a.phrase.length || a.phrase.localeCompare(b.phrase));
}

const PHRASES: Record<Language, readonly GlossaryPhrase[]> = {
  en: compile(ENGLISH_PHRASES),
  de: compile(GERMAN_PHRASES),
};

export interface GlossaryTextSegment {
  kind: 'text';
  text: string;
}

export interface GlossaryTermSegment {
  kind: 'term';
  text: string;
  topic: TopicKey;
}

export type GlossarySegment = GlossaryTextSegment | GlossaryTermSegment;

function isWordChar(char: string): boolean {
  return char === "'" || char === '\u2019' || char === '\u2018' || /\p{L}/u.test(char);
}

function matchesAt(text: string, index: number, phrase: string): boolean {
  const end = index + phrase.length;
  if (end > text.length) return false;
  const slice = text.slice(index, end);
  if (slice.length !== phrase.length || slice.toLowerCase() !== phrase) return false;
  return !isWordChar(text.charAt(end));
}

export function glossarySegmentText(segments: readonly GlossarySegment[]): string {
  return segments.map((segment) => segment.text).join('');
}

export function tokenizeGlossary(text: string, language: Language, currentTopic: TopicKey | null): GlossarySegment[] {
  const phrases = PHRASES[language];
  const segments: GlossarySegment[] = [];
  let plain = '';
  let index = 0;

  const flush = () => {
    if (plain.length === 0) return;
    segments.push({ kind: 'text', text: plain });
    plain = '';
  };

  while (index < text.length) {
    if (text.charAt(index) === '<') {
      const end = text.indexOf('>', index);
      const tagEnd = end === -1 ? text.length : end + 1;
      plain += text.slice(index, tagEnd);
      index = tagEnd;
      continue;
    }

    if (index === 0 || !isWordChar(text.charAt(index - 1))) {
      let matched: GlossaryPhrase | undefined;
      for (const phrase of phrases) {
        if (matchesAt(text, index, phrase.phrase)) {
          matched = phrase;
          break;
        }
      }
      if (matched) {
        const raw = text.slice(index, index + matched.phrase.length);
        if (matched.topic === currentTopic) {
          plain += raw;
        } else {
          flush();
          segments.push({ kind: 'term', text: raw, topic: matched.topic });
        }
        index += matched.phrase.length;
        continue;
      }
    }

    plain += text.charAt(index);
    index += 1;
  }

  flush();
  return segments;
}
