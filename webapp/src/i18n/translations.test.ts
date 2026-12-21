import { describe, expect, it } from 'vitest';
import { JOURNAL_ERROR_KEYS } from '../journal/journal';
import { RUN_SNAPSHOT_ERROR_KEYS } from '../sim/runSnapshot';
import { TRANSLATIONS } from './translations';

describe('translations', () => {
  it('has the same keys in English and German', () => {
    expect(Object.keys(TRANSLATIONS.de).sort()).toEqual(Object.keys(TRANSLATIONS.en).sort());
  });

  it('translates every new journal and run string in both languages', () => {
    const fresh = Object.keys(TRANSLATIONS.en).filter((key) => key.startsWith('journal.') || key.startsWith('run.'));
    expect(fresh.length).toBeGreaterThan(0);
    for (const key of fresh) {
      const english = TRANSLATIONS.en[key]?.trim() ?? '';
      const german = TRANSLATIONS.de[key]?.trim() ?? '';
      expect(english.length).toBeGreaterThan(0);
      expect(german.length).toBeGreaterThan(0);
      expect(german).not.toBe(english);
    }
  });

  it('has a plain-language message for every journal and run file error', () => {
    const keys = [...Object.values(JOURNAL_ERROR_KEYS), ...Object.values(RUN_SNAPSHOT_ERROR_KEYS)];
    for (const key of keys) {
      expect(TRANSLATIONS.en[key]?.trim().length).toBeGreaterThan(0);
      expect(TRANSLATIONS.de[key]?.trim().length).toBeGreaterThan(0);
      expect(TRANSLATIONS.de[key]).not.toBe(TRANSLATIONS.en[key]);
    }
  });
});
