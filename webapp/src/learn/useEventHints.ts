import { useCallback, useEffect, useRef, useState } from 'react';
import type { WorldStats } from '../render/WorldCanvas';
import type { SimParams } from '../sim/params';
import {
  HINT_DISPLAY_MS,
  PARAM_DEBOUNCE_MS,
  emptyParamDebounce,
  initialHintGate,
  isHintTypeId,
  noteParamChange,
  observeGenerationSample,
  paramPatchToHintType,
  readyParamCandidate,
  reduceHintGate,
  type GenerationBaseline,
  type GenerationSample,
  type HintGateState,
  type HintTypeId,
  type VisibleHint,
} from './eventHints';

const MUTE_KEY = 'evolution-sim-hints-muted';
const DISMISS_KEY = 'evolution-sim-dismissed-hints';

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // The toggle still works for this visit if storage is blocked.
  }
}

function readDismissed(): HintTypeId[] {
  try {
    const raw = sessionStorage.getItem(DISMISS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is HintTypeId => typeof item === 'string' && isHintTypeId(item));
  } catch {
    return [];
  }
}

function writeDismissed(dismissed: readonly HintTypeId[]): void {
  try {
    sessionStorage.setItem(DISMISS_KEY, JSON.stringify(dismissed));
  } catch {
    // Dismissal still holds in memory for this visit.
  }
}

function toGenerationSample(stats: WorldStats): GenerationSample {
  return {
    generation: stats.generation,
    simStep: stats.simStep,
    historyLength: stats.historyLength,
    lastSurvivorCount: stats.lastSurvivorCount,
    population: stats.population,
    diversity: stats.colorDiversity,
    sampleSize: stats.colorSampleSize,
  };
}

export interface EventHints {
  visible: VisibleHint | null;
  muted: boolean;
  dismiss: () => void;
  setMuted: (muted: boolean) => void;
  noteParamPatch: (patch: Partial<SimParams>) => void;
}

export function useEventHints(stats: WorldStats | null, resetToken: number): EventHints {
  const [gate, setGate] = useState<HintGateState>(() => initialHintGate(readMuted(), readDismissed()));
  const baselineRef = useRef<GenerationBaseline | null>(null);
  const debounceRef = useRef(emptyParamDebounce());
  const debounceTimerRef = useRef<ReturnType<typeof window.setTimeout> | null>(null);

  useEffect(() => {
    baselineRef.current = null;
  }, [resetToken]);

  useEffect(() => {
    if (!stats) return;
    const observed = observeGenerationSample(baselineRef.current, toGenerationSample(stats));
    baselineRef.current = observed.baseline;
    const offer = observed.candidate;
    if (!offer) return;
    const now = Date.now();
    setGate((current) => reduceHintGate(current, { type: 'offer', candidate: offer, now }));
  }, [stats]);

  useEffect(() => {
    if (!gate.visible) return;
    const remaining = gate.visible.openedAt + HINT_DISPLAY_MS - Date.now();
    const id = window.setTimeout(() => {
      setGate((current) => reduceHintGate(current, { type: 'tick', now: Date.now() }));
    }, Math.max(0, remaining));
    return () => window.clearTimeout(id);
  }, [gate.visible]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) window.clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const noteParamPatch = useCallback((patch: Partial<SimParams>) => {
    const type = paramPatchToHintType(patch);
    if (type === null) return;
    debounceRef.current = noteParamChange(debounceRef.current, type, Date.now());
    if (debounceTimerRef.current !== null) window.clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      const now = Date.now();
      const ready = readyParamCandidate(debounceRef.current, now, PARAM_DEBOUNCE_MS);
      debounceRef.current = ready.state;
      if (!ready.candidate) return;
      const offer = ready.candidate;
      setGate((current) => reduceHintGate(current, { type: 'offer', candidate: offer, now }));
    }, PARAM_DEBOUNCE_MS);
  }, []);

  const dismiss = useCallback(() => {
    setGate((current) => {
      const next = reduceHintGate(current, { type: 'dismiss', now: Date.now() });
      writeDismissed(next.dismissed);
      return next;
    });
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    writeMuted(muted);
    setGate((current) => reduceHintGate(current, { type: 'setMuted', muted }));
  }, []);

  return { visible: gate.visible, muted: gate.muted, dismiss, setMuted, noteParamPatch };
}
