import { describe, expect, it } from 'vitest';
import {
  buildJournalContext,
  createJournalEntry,
  deleteJournalEntry,
  importJournal,
  journalContextLines,
  journalToJson,
  journalToMarkdown,
  loadJournal,
  parseJournal,
  readAttachments,
  reviseJournalEntry,
  saveJournal,
  writeAttachedRun,
  type JournalEntry,
} from './journal';
import { MemoryStore, type KeyValueStore } from '../persist/keyValue';
import { SimulationEngine } from '../sim/engine';
import { DEFAULT_PARAMS, type SimParams } from '../sim/params';

const NOW = '2026-12-21T12:00:00.000Z';
const LATER = '2026-12-21T13:00:00.000Z';

function params(patch: Partial<SimParams> = {}): SimParams {
  return { ...DEFAULT_PARAMS, deterministic: true, rngSeed: 99, ...patch };
}

function context(patch: Partial<SimParams> = {}, completed = false) {
  const world = params(patch);
  return buildJournalContext({
    now: NOW,
    params: world,
    generation: completed ? 4 : 0,
    simStep: 3,
    lastSurvivorCount: completed ? 12 : 0,
    aliveCount: 40,
    hasCompletedGeneration: completed,
  });
}

function entry(id: string, changed: string, patch?: Partial<SimParams>): JournalEntry {
  return createJournalEntry({ changed, expect: 'more variety', saw: 'the curve fell', explain: 'mutation scrambled brains' }, context(patch), NOW, id);
}

class QuotaStore implements KeyValueStore {
  private readonly map = new Map<string, string>();
  constructor(private readonly limit: number) {}
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (value.length > this.limit) {
      const err = new DOMException('quota', 'QuotaExceededError');
      throw err;
    }
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

class AttachmentQuotaStore implements KeyValueStore {
  private readonly map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (key.startsWith('evolution-sim-journal-run:')) throw new DOMException('quota', 'QuotaExceededError');
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

class ClosedStore implements KeyValueStore {
  getItem(): string | null {
    throw new Error('denied');
  }
  setItem(): void {
    throw new Error('denied');
  }
  removeItem(): void {
    throw new Error('denied');
  }
}

describe('observation journal', () => {
  it('stores, edits, and deletes notes without touching the others', () => {
    const store = new MemoryStore();
    const first = entry('note-a', 'raised mutation');
    const second = entry('note-b', 'switched the survival rule');
    expect(saveJournal(store, [first, second]).ok).toBe(true);
    expect(loadJournal(store).entries.map((item) => item.id)).toEqual(['note-b', 'note-a']);

    const edited = reviseJournalEntry(first, { changed: 'raised mutation a lot', expect: 'more variety', saw: 'the curve fell', explain: 'mutation scrambled brains' }, LATER);
    expect(edited.id).toBe(first.id);
    expect(edited.createdAt).toBe(first.createdAt);
    expect(edited.updatedAt).toBe(LATER);
    expect(saveJournal(store, [edited, second]).ok).toBe(true);
    expect(loadJournal(store).entries.find((item) => item.id === 'note-a')?.changed).toBe('raised mutation a lot');

    const removed = deleteJournalEntry(store, loadJournal(store).entries, 'note-a');
    expect(removed.ok).toBe(true);
    if (removed.ok) expect(removed.entries.map((item) => item.id)).toEqual(['note-b']);
    expect(loadJournal(store).entries.map((item) => item.id)).toEqual(['note-b']);
  });

  it('round-trips JSON, including a non-repeatable run and a repeatable seed', () => {
    const seeded = entry('note-seed', 'same seed twice');
    expect(seeded.context.deterministic).toBe(true);
    expect(seeded.context.rngSeed).toBe(99);
    const open = createJournalEntry(
      { changed: 'heat', expect: 'slower on the cold side', saw: 'they bunched up', explain: 'cold ground slows them' },
      context({ deterministic: false }),
      NOW,
      'note-open',
    );
    expect(open.context.rngSeed).toBeNull();

    const json = journalToJson([seeded, open], {}, LATER);
    const parsed = parseJournal(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.entries.map((item) => item.id)).toEqual(['note-seed', 'note-open']);
    const again = parsed.entries.find((item) => item.id === 'note-seed');
    expect(again?.context.params).toEqual(seeded.context.params);
    expect(again?.context.survivorBasis).toBe('alive-now');

    const completed = createJournalEntry(emptyish(), context({}, true), NOW, 'note-done');
    expect(completed.context.survivorBasis).toBe('last-generation');
    expect(completed.context.survivorCount).toBe(12);
    expect(parseJournal(journalToJson([completed], {}, LATER)).ok).toBe(true);
  });

  it('writes Markdown in both languages with the four prompts and the captured context', () => {
    const note = entry('note-md', 'I raised the mutation rate');
    const english = journalToMarkdown([note], 'en');
    expect(english).toContain('# Observation journal');
    expect(english).toContain('What I changed');
    expect(english).toContain('What I expect');
    expect(english).toContain('What I saw');
    expect(english).toContain('How I explain it');
    expect(english).toContain('I raised the mutation rate');
    expect(english).toContain('Repeatable seed: 99');

    const german = journalToMarkdown([note], 'de');
    expect(german).toContain('# Beobachtungsjournal');
    expect(german).toContain('Ich habe geändert');
    expect(german).toContain('Ich erwarte');
    expect(german).toContain('Ich habe gesehen');
    expect(german).toContain('Das erkläre ich so');
    expect(german).toContain('Wiederholbarer Startwert: 99');
    expect(journalContextLines(note.context, 'de').join(' ')).toContain('Überlebensregel');
  });

  it('imports a file onto existing notes and refuses a corrupted file', () => {
    const store = new MemoryStore();
    const kept = entry('note-keep', 'leave this');
    expect(saveJournal(store, [kept]).ok).toBe(true);
    const incoming = entry('note-new', 'imported');
    const file = journalToJson([incoming], {}, LATER);
    const imported = importJournal(store, file);
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(imported.imported).toBe(1);
    expect(loadJournal(store).entries.map((item) => item.id).sort()).toEqual(['note-keep', 'note-new']);

    const before = loadJournal(store).entries;
    expect(importJournal(store, '{').ok).toBe(false);
    expect(importJournal(store, JSON.stringify({ schema: 'evolution-sim-journal', version: 9, entries: [] })).ok).toBe(false);
    expect(importJournal(store, JSON.stringify({ schema: 'nope', version: 1, entries: [] })).ok).toBe(false);
    expect(importJournal(store, JSON.stringify({ schema: 'evolution-sim-journal', version: 1, entries: [{ id: 'x' }] })).ok).toBe(false);
    expect(loadJournal(store).entries).toEqual(before);
  });

  it('keeps the note when a copied world does not fit, and round-trips one that does', async () => {
    const world = new SimulationEngine(params({ sizeX: 8, sizeY: 8, population: 2, genomeInitialLength: 4, genomeMaxLength: 8, maxNumberNeurons: 2 }));
    const snapshot = await world.captureRunSnapshot(NOW);
    const note = createJournalEntry(
      { changed: 'with a world', expect: 'the same creatures', saw: 'they were still there', explain: 'the file kept them' },
      buildJournalContext({
        now: NOW,
        params: snapshot.params,
        generation: snapshot.generation,
        simStep: snapshot.simStep,
        lastSurvivorCount: snapshot.lastSurvivorCount,
        aliveCount: snapshot.individuals.filter((indiv) => indiv.alive).length,
        hasCompletedGeneration: false,
      }),
      NOW,
      'note-world',
    );
    const roomy = new MemoryStore();
    expect(saveJournal(roomy, [{ ...note, attachedRunId: note.id }]).ok).toBe(true);
    expect(writeAttachedRun(roomy, note.id, snapshot).ok).toBe(true);
    const exported = journalToJson(loadJournal(roomy).entries, readAttachments(roomy, loadJournal(roomy).entries), LATER);
    const parsed = parseJournal(exported);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.attachments[note.id]?.schema).toBe('evolution-sim-run');

    const other = new MemoryStore();
    const brought = importJournal(other, exported);
    expect(brought.ok).toBe(true);
    if (!brought.ok) return;
    expect(brought.attachmentWarning).toBe(false);
    expect(brought.entries[0]?.attachedRunId).toBe(note.id);
    expect(readAttachments(other, brought.entries)[note.id]?.generation).toBe(snapshot.generation);

    const tight = new AttachmentQuotaStore();
    const skipped = importJournal(tight, exported);
    expect(skipped.ok).toBe(true);
    if (!skipped.ok) return;
    expect(skipped.attachmentWarning).toBe(true);
    expect(skipped.entries[0]?.attachedRunId).toBeNull();
    expect(loadJournal(tight).entries[0]?.changed).toBe(note.changed);
  });

  it('reports a full or closed browser without wiping notes it cannot write', () => {
    const store = new QuotaStore(10);
    const result = saveJournal(store, [entry('note-a', 'too big for this limit')]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe('quota');
    expect(loadJournal(store).entries).toEqual([]);

    const closed = new ClosedStore();
    expect(loadJournal(closed).problem).toBe('unavailable');
    const denied = saveJournal(closed, [entry('note-a', 'nope')]);
    expect(denied.ok).toBe(false);
    if (!denied.ok) expect(denied.code).toBe('unavailable');
  });

  it('does not treat a damaged local copy as a stack of notes', () => {
    const store = new MemoryStore();
    store.setItem('evolution-sim-journal', '{not json');
    expect(loadJournal(store)).toEqual({ entries: [], problem: 'corrupt' });
  });
});

function emptyish() {
  return { changed: '', expect: '', saw: '', explain: '' };
}
