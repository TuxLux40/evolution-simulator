import { useRef, useState } from 'react';
import { downloadText } from '../export/exporters';
import {
  JOURNAL_ERROR_KEYS,
  createJournalEntry,
  deleteJournalEntry,
  emptyDraft,
  importJournal,
  journalContextLines,
  journalToJson,
  journalToMarkdown,
  loadJournal,
  readAttachments,
  readAttachedRun,
  removeAttachedRun,
  reviseJournalEntry,
  saveJournal,
  writeAttachedRun,
  type JournalDraft,
  type JournalEntry,
} from '../journal/journal';
import { browserStore } from '../persist/keyValue';
import type { RunSnapshot } from '../sim/runSnapshot';
import type { SimParams } from '../sim/params';
import { useI18n } from '../i18n/I18nContext';
import type { RunNotice } from './ControlPanel';

interface ObservationJournalProps {
  onCapture: () => Promise<{ snapshot: RunSnapshot; context: JournalEntry['context'] }>;
  onApplySettings: (params: Omit<SimParams, 'computeBackend'>) => void;
  onRestoreRun: (snapshot: RunSnapshot) => Promise<RunNotice>;
  defaultOpen?: boolean;
}

export function ObservationJournal({ onCapture, onApplySettings, onRestoreRun, defaultOpen = false }: ObservationJournalProps) {
  const { t, language } = useI18n();
  const [entries, setEntries] = useState<JournalEntry[]>(() => loadJournal(browserStore()).entries);
  const [storageProblem, setStorageProblem] = useState(() => loadJournal(browserStore()).problem);
  const [draft, setDraft] = useState<JournalDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [keepWorld, setKeepWorld] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<RunNotice | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);

  const editing = entries.find((entry) => entry.id === editingId) ?? null;

  const setField = (key: keyof JournalDraft, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const resetForm = () => {
    setDraft(emptyDraft());
    setEditingId(null);
    setKeepWorld(false);
  };

  const handleSave = async () => {
    const store = browserStore();
    const now = new Date().toISOString();
    let next: JournalEntry;
    let snapshot: RunSnapshot | null = null;
    if (editing && !keepWorld) {
      next = reviseJournalEntry(editing, draft, now);
    } else {
      const captured = await onCapture();
      snapshot = captured.snapshot;
      next = editing ? reviseJournalEntry(editing, draft, now) : createJournalEntry(draft, captured.context, now);
    }

    let attachmentWarning = false;
    if (keepWorld && snapshot) {
      const wrote = writeAttachedRun(store, next.id, snapshot);
      if (wrote.ok) next = { ...next, attachedRunId: next.id };
      else attachmentWarning = true;
    }

    const withoutOld = entries.filter((entry) => entry.id !== next.id);
    const saved = saveJournal(store, [next, ...withoutOld]);
    if (!saved.ok) {
      if (keepWorld && snapshot) removeAttachedRun(store, next.id);
      setNotice({ tone: 'error', key: saved.code === 'quota' && keepWorld ? 'journal.attachmentSkipped' : 'journal.storageUnavailable' });
      setStorageProblem(saved.code);
      return;
    }
    setEntries(loadJournal(store).entries);
    setStorageProblem(null);
    resetForm();
    setNotice({ tone: attachmentWarning ? 'warn' : 'ok', key: attachmentWarning ? 'journal.attachmentSkipped' : 'journal.saved' });
  };

  const handleDelete = (id: string) => {
    const store = browserStore();
    const result = deleteJournalEntry(store, entries, id);
    if (!result.ok) {
      setNotice({ tone: 'error', key: 'journal.storageUnavailable' });
      return;
    }
    setEntries(result.entries);
    if (editingId === id) resetForm();
    setPendingDeleteId(null);
  };

  const handleUseSettings = (entry: JournalEntry) => {
    const { computeBackend: _backend, ...rest } = entry.context.params;
    onApplySettings(rest);
  };

  const handleLoadWorld = async (entry: JournalEntry) => {
    if (!entry.attachedRunId) return;
    const read = readAttachedRun(browserStore(), entry.attachedRunId);
    if (!read.ok) {
      setNotice({ tone: 'error', key: journalProblemKey(read.code) });
      return;
    }
    setNotice(await onRestoreRun(read.snapshot));
  };

  const handleRemoveWorld = (entry: JournalEntry) => {
    const store = browserStore();
    if (entry.attachedRunId) removeAttachedRun(store, entry.attachedRunId);
    const next = entries.map((item) => (item.id === entry.id ? { ...item, attachedRunId: null } : item));
    const saved = saveJournal(store, next);
    if (!saved.ok) {
      setNotice({ tone: 'error', key: 'journal.storageUnavailable' });
      return;
    }
    setEntries(loadJournal(store).entries);
  };

  const handleExport = (kind: 'json' | 'markdown') => {
    const store = browserStore();
    const current = loadJournal(store).entries;
    if (kind === 'markdown') {
      downloadText('evolution-sim-journal', journalToMarkdown(current, language), 'md', 'text/markdown;charset=utf-8');
      return;
    }
    downloadText('evolution-sim-journal', journalToJson(current, readAttachments(store, current), new Date().toISOString()), 'json', 'application/json');
  };

  const handleImport = async (file: File) => {
    let text: string;
    try {
      text = await file.text();
    } catch {
      setNotice({ tone: 'error', key: 'journal.error.notJson' });
      return;
    }
    const result = importJournal(browserStore(), text);
    if (!result.ok) {
      setNotice({ tone: 'error', key: journalProblemKey(result.code) });
      return;
    }
    setEntries(result.entries);
    setStorageProblem(null);
    setNotice({
      tone: result.attachmentWarning ? 'warn' : 'ok',
      key: result.attachmentWarning ? 'journal.importedPartial' : 'journal.imported',
      vars: { count: result.imported },
    });
  };

  const storageKey = storageProblem === 'corrupt' ? 'journal.storageCorrupt' : storageProblem === 'unavailable' || storageProblem === 'quota' ? 'journal.storageUnavailable' : null;

  return (
    <details className="journal" {...(defaultOpen ? { open: true } : {})}>
      <summary>{t('journal.summary')}</summary>
      <div className="journal-body">
        <p className="hint" id="journal-intro">
          {t('journal.intro')}
        </p>
        {storageKey && <p className="hint warn">{t(storageKey)}</p>}
        {editing && <p className="hint">{t('journal.editing', { when: formatWhen(editing.createdAt, language) })}</p>}
        <JournalField id="journal-changed" label={t('journal.changed')} placeholder={t('journal.changedPlaceholder')} value={draft.changed} onChange={(value) => setField('changed', value)} />
        <JournalField id="journal-expect" label={t('journal.expect')} placeholder={t('journal.expectPlaceholder')} value={draft.expect} onChange={(value) => setField('expect', value)} />
        <JournalField id="journal-saw" label={t('journal.saw')} placeholder={t('journal.sawPlaceholder')} value={draft.saw} onChange={(value) => setField('saw', value)} />
        <JournalField id="journal-explain" label={t('journal.explain')} placeholder={t('journal.explainPlaceholder')} value={draft.explain} onChange={(value) => setField('explain', value)} />
        <label className="field checkbox" htmlFor="journal-keep-world">
          <input id="journal-keep-world" type="checkbox" checked={keepWorld} onChange={(e) => setKeepWorld(e.target.checked)} />
          <span>{t('journal.keepWorld')}</span>
        </label>
        <div className="button-row">
          <button type="button" onClick={() => void handleSave()}>
            {editing ? t('journal.update') : t('journal.save')}
          </button>
          {editing && (
            <button type="button" className="secondary" onClick={resetForm}>
              {t('journal.cancel')}
            </button>
          )}
        </div>
        <div className="button-row">
          <button type="button" className="secondary" onClick={() => handleExport('json')}>
            {t('journal.exportJson')}
          </button>
          <button type="button" className="secondary" onClick={() => handleExport('markdown')}>
            {t('journal.exportMarkdown')}
          </button>
          <button type="button" className="secondary" onClick={() => importRef.current?.click()}>
            {t('journal.importJson')}
          </button>
          <input
            ref={importRef}
            className="visually-hidden"
            type="file"
            accept="application/json,.json"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void handleImport(file);
            }}
          />
        </div>
        {notice && (
          <p className={notice.tone === 'ok' ? 'hint ok' : notice.tone === 'warn' ? 'hint warn' : 'hint error'} role="status" aria-live="polite">
            {t(notice.key, notice.vars)}
          </p>
        )}
        {entries.length === 0 ? (
          <p className="hint">{t('journal.empty')}</p>
        ) : (
          <ul className="journal-list">
            {entries.map((entry) => (
              <li key={entry.id} className="journal-entry">
                <p className="journal-when">{formatWhen(entry.createdAt, language)}</p>
                <NoteText label={t('journal.changed')} text={entry.changed} />
                <NoteText label={t('journal.expect')} text={entry.expect} />
                <NoteText label={t('journal.saw')} text={entry.saw} />
                <NoteText label={t('journal.explain')} text={entry.explain} />
                <p className="journal-context">{journalContextLines(entry.context, language).join(' ')}</p>
                {!entry.context.deterministic && <p className="hint">{t('journal.notRepeatable')}</p>}
                <div className="button-row">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(entry.id);
                      setDraft({ changed: entry.changed, expect: entry.expect, saw: entry.saw, explain: entry.explain });
                      setKeepWorld(false);
                      setPendingDeleteId(null);
                    }}
                  >
                    {t('journal.edit')}
                  </button>
                  {pendingDeleteId === entry.id ? (
                    <>
                      <button type="button" onClick={() => handleDelete(entry.id)}>
                        {t('journal.confirmDelete')}
                      </button>
                      <button type="button" className="secondary" onClick={() => setPendingDeleteId(null)}>
                        {t('journal.keep')}
                      </button>
                    </>
                  ) : (
                    <button type="button" className="secondary" onClick={() => setPendingDeleteId(entry.id)}>
                      {t('journal.delete')}
                    </button>
                  )}
                </div>
                <div className="button-row">
                  <button type="button" onClick={() => handleUseSettings(entry)} aria-describedby={`journal-settings-${entry.id}`}>
                    {t('journal.useSettings')}
                  </button>
                </div>
                <p className="hint" id={`journal-settings-${entry.id}`}>
                  {t('journal.useSettingsHint')}
                </p>
                {entry.attachedRunId && (
                  <div className="button-row">
                    <button type="button" onClick={() => void handleLoadWorld(entry)}>
                      {t('journal.loadWorld')}
                    </button>
                    <button type="button" className="secondary" onClick={() => handleRemoveWorld(entry)}>
                      {t('journal.removeWorld')}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}

function JournalField({ id, label, placeholder, value, onChange }: { id: string; label: string; placeholder: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <textarea id={id} value={value} placeholder={placeholder} maxLength={4000} rows={2} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function NoteText({ label, text }: { label: string; text: string }) {
  if (!text.trim()) return null;
  return (
    <p className="journal-note">
      <span className="journal-note-label">{label}</span> {text}
    </p>
  );
}

function journalProblemKey(code: 'missing' | 'quota' | 'unavailable' | keyof typeof JOURNAL_ERROR_KEYS): string {
  switch (code) {
    case 'not-json':
    case 'not-object':
    case 'bad-schema':
    case 'unsupported-version':
    case 'bad-entries':
    case 'bad-attachment':
      return JOURNAL_ERROR_KEYS[code];
    case 'missing':
      return 'journal.worldMissing';
    case 'quota':
    case 'unavailable':
      return 'journal.storageUnavailable';
    default: {
      const unexpected: never = code;
      return unexpected;
    }
  }
}

function formatWhen(iso: string, language: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(language === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}
