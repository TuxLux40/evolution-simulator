// A private Predict–Observe–Explain notebook. Notes stay in the browser.
// A downloaded JSON or Markdown file is the copy the learner can keep elsewhere.
// Nothing in here talks to a server.

import { TRANSLATIONS, type Language } from '../i18n/translations';
import { readRaw, removeRaw, writeRaw, type KeyValueStore, type StorageProblem } from '../persist/keyValue';
import { validateSimParams, validateRunSnapshot, type RunSnapshot } from '../sim/runSnapshot';
import type { SimParams } from '../sim/params';

export const JOURNAL_SCHEMA = 'evolution-sim-journal';
export const JOURNAL_VERSION = 1;
export const JOURNAL_STORAGE_KEY = 'evolution-sim-journal';
export const MAX_NOTE_LENGTH = 4000;
const MAX_ENTRIES = 1000;

export const JOURNAL_ERROR_CODES = ['not-json', 'not-object', 'bad-schema', 'unsupported-version', 'bad-entries', 'bad-attachment'] as const;
export type JournalErrorCode = (typeof JOURNAL_ERROR_CODES)[number];

export const JOURNAL_ERROR_KEYS: Record<JournalErrorCode, string> = {
  'not-json': 'journal.error.notJson',
  'not-object': 'journal.error.notObject',
  'bad-schema': 'journal.error.badSchema',
  'unsupported-version': 'journal.error.unsupportedVersion',
  'bad-entries': 'journal.error.badEntries',
  'bad-attachment': 'journal.error.badAttachment',
};

export type SurvivorBasis = 'last-generation' | 'alive-now';

export interface JournalContext {
  capturedAt: string;
  generation: number;
  simStep: number;
  challenge: SimParams['challenge'];
  pointMutationRate: number;
  geneInsertionDeletionRate: number;
  sexualReproduction: boolean;
  deterministic: boolean;
  /** Set only when the run can be repeated from a seed. */
  rngSeed: number | null;
  population: number;
  survivorCount: number;
  survivorRate: number;
  aliveCount: number;
  survivorBasis: SurvivorBasis;
  /** Every knob, so "start again" can put the same world settings back. */
  params: SimParams;
}

export interface JournalDraft {
  changed: string;
  expect: string;
  saw: string;
  explain: string;
}

export interface JournalEntry {
  id: string;
  createdAt: string;
  updatedAt: string;
  changed: string;
  expect: string;
  saw: string;
  explain: string;
  context: JournalContext;
  attachedRunId: string | null;
}

export type JournalParseResult =
  | { ok: true; entries: JournalEntry[]; attachments: Record<string, RunSnapshot> }
  | { ok: false; code: JournalErrorCode };

export type JournalLoad = { entries: JournalEntry[]; problem: null | 'corrupt' | StorageProblem };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 40 && !Number.isNaN(Date.parse(value));
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9._:-]{1,80}$/.test(value);
}

function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match));
}

export function formatPercent(rate: number): string {
  if (!Number.isFinite(rate)) return '0.0';
  return (Math.round(rate * 1000) / 10).toFixed(1);
}

export function makeId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    // Fall through to a local id. This is only a note id, not a sim seed.
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function emptyDraft(): JournalDraft {
  return { changed: '', expect: '', saw: '', explain: '' };
}

function clipNote(value: string): string {
  return value.slice(0, MAX_NOTE_LENGTH);
}

export function buildJournalContext(input: {
  now: string;
  params: SimParams;
  generation: number;
  simStep: number;
  lastSurvivorCount: number;
  aliveCount: number;
  hasCompletedGeneration: boolean;
}): JournalContext {
  const population = input.params.population;
  const survivorCount = input.hasCompletedGeneration ? input.lastSurvivorCount : input.aliveCount;
  const survivorRate = population > 0 ? survivorCount / population : 0;
  return {
    capturedAt: input.now,
    generation: input.generation,
    simStep: input.simStep,
    challenge: input.params.challenge,
    pointMutationRate: input.params.pointMutationRate,
    geneInsertionDeletionRate: input.params.geneInsertionDeletionRate,
    sexualReproduction: input.params.sexualReproduction,
    deterministic: input.params.deterministic,
    rngSeed: input.params.deterministic ? input.params.rngSeed : null,
    population,
    survivorCount,
    survivorRate,
    aliveCount: input.aliveCount,
    survivorBasis: input.hasCompletedGeneration ? 'last-generation' : 'alive-now',
    params: { ...input.params },
  };
}

export function createJournalEntry(draft: JournalDraft, context: JournalContext, now: string, id = makeId()): JournalEntry {
  return {
    id,
    createdAt: now,
    updatedAt: now,
    changed: clipNote(draft.changed),
    expect: clipNote(draft.expect),
    saw: clipNote(draft.saw),
    explain: clipNote(draft.explain),
    context,
    attachedRunId: null,
  };
}

export function reviseJournalEntry(entry: JournalEntry, draft: JournalDraft, now: string): JournalEntry {
  return {
    ...entry,
    updatedAt: now,
    changed: clipNote(draft.changed),
    expect: clipNote(draft.expect),
    saw: clipNote(draft.saw),
    explain: clipNote(draft.explain),
  };
}

export function journalContextLines(context: JournalContext, language: Language): string[] {
  const t = TRANSLATIONS[language];
  const rule = t[`challengeOption.${context.challenge}`] ?? String(context.challenge);
  const mutation = `${(context.pointMutationRate * 100).toFixed(2)}%`;
  const vars = { count: context.survivorCount, population: context.population, percent: formatPercent(context.survivorRate) };
  let survivor: string;
  switch (context.survivorBasis) {
    case 'last-generation':
      survivor = fill(t['journal.survivorLast'], vars);
      break;
    case 'alive-now':
      survivor = fill(t['journal.survivorAlive'], vars);
      break;
    default: {
      const unexpected: never = context.survivorBasis;
      survivor = unexpected;
    }
  }
  return [
    fill(t['journal.contextGeneration'], { generation: context.generation, step: context.simStep }),
    fill(t['journal.contextRule'], { rule }),
    fill(t['journal.contextMutation'], { rate: mutation }),
    context.sexualReproduction ? t['journal.contextSexual'] : t['journal.contextAsexual'],
    context.deterministic && context.rngSeed !== null ? fill(t['journal.contextSeed'], { seed: context.rngSeed }) : t['journal.contextNotSeeded'],
    survivor,
  ];
}

function byNewest(a: JournalEntry, b: JournalEntry): number {
  if (a.createdAt === b.createdAt) return a.id < b.id ? 1 : -1;
  return a.createdAt < b.createdAt ? 1 : -1;
}

export function journalToMarkdown(entries: JournalEntry[], language: Language): string {
  const t = TRANSLATIONS[language];
  const blocks = [...entries].sort(byNewest).map((entry) => {
    const section = (label: string, body: string) => `**${label}**\n\n${body.trim() || '—'}`;
    return [
      `## ${entry.createdAt}`,
      '',
      section(t['journal.changed'], entry.changed),
      '',
      section(t['journal.expect'], entry.expect),
      '',
      section(t['journal.saw'], entry.saw),
      '',
      section(t['journal.explain'], entry.explain),
      '',
      journalContextLines(entry.context, language).join(' '),
    ].join('\n');
  });
  return [`# ${t['journal.markdownTitle']}`, '', ...blocks].join('\n').trimEnd() + '\n';
}

function attachmentKey(id: string): string {
  return `evolution-sim-journal-run:${id}`;
}

export function journalDocument(
  entries: JournalEntry[],
  attachments: Readonly<Record<string, RunSnapshot>>,
  exportedAt: string,
): {
  schema: typeof JOURNAL_SCHEMA;
  version: typeof JOURNAL_VERSION;
  exportedAt: string;
  entries: Array<JournalEntry & { attachedRun?: RunSnapshot }>;
} {
  return {
    schema: JOURNAL_SCHEMA,
    version: JOURNAL_VERSION,
    exportedAt,
    entries: [...entries].sort(byNewest).map((entry) => {
      const attached = entry.attachedRunId ? attachments[entry.attachedRunId] : undefined;
      if (!attached) return { ...entry, attachedRunId: null };
      return { ...entry, attachedRunId: entry.id, attachedRun: attached };
    }),
  };
}

export function journalToJson(entries: JournalEntry[], attachments: Readonly<Record<string, RunSnapshot>>, exportedAt: string): string {
  return JSON.stringify(journalDocument(entries, attachments, exportedAt), null, 2);
}

function readNote(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > MAX_NOTE_LENGTH) return null;
  return value;
}

function readContext(value: unknown): JournalContext | null {
  if (!isRecord(value)) return null;
  const params = validateSimParams(value.params);
  if (!params || !isTimestamp(value.capturedAt)) return null;
  if (!isInt(value.generation, 0, 1_000_000_000) || !isInt(value.simStep, 0, params.stepsPerGeneration - 1)) return null;
  if (value.challenge !== params.challenge) return null;
  if (value.pointMutationRate !== params.pointMutationRate) return null;
  if (value.geneInsertionDeletionRate !== params.geneInsertionDeletionRate) return null;
  if (value.sexualReproduction !== params.sexualReproduction) return null;
  if (value.deterministic !== params.deterministic) return null;
  if (value.population !== params.population) return null;
  if (params.deterministic) {
    if (value.rngSeed !== params.rngSeed) return null;
  } else if (value.rngSeed !== null) {
    return null;
  }
  if (!isInt(value.survivorCount, 0, params.population) || !isInt(value.aliveCount, 0, params.population)) return null;
  if (typeof value.survivorRate !== 'number' || !Number.isFinite(value.survivorRate)) return null;
  const expectedRate = params.population > 0 ? value.survivorCount / params.population : 0;
  if (Math.abs(value.survivorRate - expectedRate) > 1e-6) return null;
  if (value.survivorBasis !== 'last-generation' && value.survivorBasis !== 'alive-now') return null;
  return {
    capturedAt: value.capturedAt,
    generation: value.generation,
    simStep: value.simStep,
    challenge: params.challenge,
    pointMutationRate: params.pointMutationRate,
    geneInsertionDeletionRate: params.geneInsertionDeletionRate,
    sexualReproduction: params.sexualReproduction,
    deterministic: params.deterministic,
    rngSeed: params.deterministic ? params.rngSeed : null,
    population: params.population,
    survivorCount: value.survivorCount,
    survivorRate: value.survivorRate,
    aliveCount: value.aliveCount,
    survivorBasis: value.survivorBasis,
    params,
  };
}

function isInt(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

export function parseJournal(text: string): JournalParseResult {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, code: 'not-json' };
  }
  if (!isRecord(value)) return { ok: false, code: 'not-object' };
  if (value.schema !== JOURNAL_SCHEMA) return { ok: false, code: 'bad-schema' };
  if (value.version !== JOURNAL_VERSION) return { ok: false, code: 'unsupported-version' };
  if (!Array.isArray(value.entries) || value.entries.length > MAX_ENTRIES) return { ok: false, code: 'bad-entries' };

  const entries: JournalEntry[] = [];
  const attachments: Record<string, RunSnapshot> = {};
  const seen = new Set<string>();
  for (const raw of value.entries) {
    if (!isRecord(raw) || !isId(raw.id) || seen.has(raw.id)) return { ok: false, code: 'bad-entries' };
    if (!isTimestamp(raw.createdAt) || !isTimestamp(raw.updatedAt)) return { ok: false, code: 'bad-entries' };
    const changed = readNote(raw.changed);
    const expect = readNote(raw.expect);
    const saw = readNote(raw.saw);
    const explain = readNote(raw.explain);
    const context = readContext(raw.context);
    if (changed === null || expect === null || saw === null || explain === null || !context) return { ok: false, code: 'bad-entries' };
    seen.add(raw.id);

    let attachedRunId: string | null = null;
    if ('attachedRun' in raw && raw.attachedRun !== undefined) {
      const parsedRun = validateRunSnapshot(raw.attachedRun);
      if (!parsedRun.ok) return { ok: false, code: 'bad-attachment' };
      attachments[raw.id] = parsedRun.snapshot;
      attachedRunId = raw.id;
    } else if (raw.attachedRunId === null) {
      attachedRunId = null;
    } else if (isId(raw.attachedRunId)) {
      attachedRunId = raw.attachedRunId;
    } else {
      return { ok: false, code: 'bad-entries' };
    }
    entries.push({
      id: raw.id,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      changed,
      expect,
      saw,
      explain,
      context,
      attachedRunId,
    });
  }
  entries.sort(byNewest);
  return { ok: true, entries, attachments };
}

function storedDocument(entries: JournalEntry[]): string {
  return JSON.stringify({
    schema: JOURNAL_SCHEMA,
    version: JOURNAL_VERSION,
    entries: [...entries].sort(byNewest),
  });
}

export function loadJournal(store: KeyValueStore): JournalLoad {
  const raw = readRaw(store, JOURNAL_STORAGE_KEY);
  if (!raw.ok) return { entries: [], problem: raw.code };
  if (raw.value === null) return { entries: [], problem: null };
  const parsed = parseJournal(raw.value);
  if (!parsed.ok) return { entries: [], problem: 'corrupt' };
  return { entries: parsed.entries, problem: null };
}

export function saveJournal(store: KeyValueStore, entries: JournalEntry[]): { ok: true } | { ok: false; code: StorageProblem } {
  return writeRaw(store, JOURNAL_STORAGE_KEY, storedDocument(entries));
}

export function mergeJournalEntries(current: JournalEntry[], incoming: JournalEntry[]): JournalEntry[] {
  const byId = new Map<string, JournalEntry>();
  for (const entry of current) byId.set(entry.id, entry);
  for (const entry of incoming) byId.set(entry.id, entry);
  return [...byId.values()].sort(byNewest);
}

export function writeAttachedRun(store: KeyValueStore, id: string, snapshot: RunSnapshot): { ok: true } | { ok: false; code: StorageProblem } {
  return writeRaw(store, attachmentKey(id), JSON.stringify(snapshot));
}

export function readAttachedRun(store: KeyValueStore, id: string): { ok: true; snapshot: RunSnapshot } | { ok: false; code: 'missing' | StorageProblem | JournalErrorCode } {
  const raw = readRaw(store, attachmentKey(id));
  if (!raw.ok) return raw;
  if (raw.value === null) return { ok: false, code: 'missing' };
  const parsed = parseJournalSafeRun(raw.value);
  return parsed;
}

function parseJournalSafeRun(text: string): { ok: true; snapshot: RunSnapshot } | { ok: false; code: JournalErrorCode } {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, code: 'not-json' };
  }
  const parsed = validateRunSnapshot(value);
  if (!parsed.ok) return { ok: false, code: 'bad-attachment' };
  return { ok: true, snapshot: parsed.snapshot };
}

export function removeAttachedRun(store: KeyValueStore, id: string): void {
  removeRaw(store, attachmentKey(id));
}

export function readAttachments(store: KeyValueStore, entries: JournalEntry[]): Record<string, RunSnapshot> {
  const attachments: Record<string, RunSnapshot> = {};
  for (const entry of entries) {
    if (!entry.attachedRunId) continue;
    const read = readAttachedRun(store, entry.attachedRunId);
    if (read.ok) attachments[entry.attachedRunId] = read.snapshot;
  }
  return attachments;
}

export type ImportJournalResult =
  | { ok: true; entries: JournalEntry[]; imported: number; attachmentWarning: boolean }
  | { ok: false; code: JournalErrorCode | StorageProblem };

/**
 * Merges a journal file into what is already stored.
 * A file that does not validate does not change the stored notes.
 * If a copied world does not fit, the note is still kept and `attachmentWarning` is set.
 */
export function importJournal(store: KeyValueStore, text: string): ImportJournalResult {
  const parsed = parseJournal(text);
  if (!parsed.ok) return parsed;
  const current = loadJournal(store);
  if (current.problem === 'unavailable' || current.problem === 'quota') return { ok: false, code: current.problem };
  const base = current.problem === 'corrupt' ? [] : current.entries;

  let attachmentWarning = false;
  const incoming = parsed.entries.map((entry) => {
    const snapshot = parsed.attachments[entry.id];
    if (!snapshot) return { ...entry, attachedRunId: null };
    const wrote = writeAttachedRun(store, entry.id, snapshot);
    if (!wrote.ok) {
      attachmentWarning = true;
      return { ...entry, attachedRunId: null };
    }
    return { ...entry, attachedRunId: entry.id };
  });

  const entries = mergeJournalEntries(base, incoming);
  const saved = saveJournal(store, entries);
  if (!saved.ok) return saved;
  return { ok: true, entries, imported: incoming.length, attachmentWarning };
}

export function deleteJournalEntry(store: KeyValueStore, entries: JournalEntry[], id: string): { ok: true; entries: JournalEntry[] } | { ok: false; code: StorageProblem } {
  const target = entries.find((entry) => entry.id === id);
  const next = entries.filter((entry) => entry.id !== id);
  const saved = saveJournal(store, next);
  if (!saved.ok) return saved;
  if (target?.attachedRunId) removeAttachedRun(store, target.attachedRunId);
  return { ok: true, entries: next };
}
