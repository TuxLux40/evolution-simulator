// Three quick slots in the browser, next to the downloadable run file.
// The file is the copy you can move. A slot is only a convenience on this computer.

import { readRaw, removeRaw, writeRaw, type KeyValueStore, type StorageProblem } from './keyValue';
import { parseRunSnapshot, type RunSnapshot, type RunSnapshotResult } from '../sim/runSnapshot';

export const QUICK_SLOT_COUNT = 3;
const INDEX_KEY = 'evolution-sim-run-slots';

export interface SlotMeta {
  savedAt: string;
  generation: number;
}

export type SlotWriteResult = { ok: true } | { ok: false; code: StorageProblem };
export type SlotReadResult = RunSnapshotResult | { ok: false; code: 'missing' | StorageProblem };

function blobKey(slot: number): string {
  return `evolution-sim-run-slot:${slot}`;
}

function emptyIndex(): Array<SlotMeta | null> {
  return Array.from({ length: QUICK_SLOT_COUNT }, () => null);
}

function isSlot(slot: number): boolean {
  return Number.isInteger(slot) && slot >= 1 && slot <= QUICK_SLOT_COUNT;
}

export function readSlotIndex(store: KeyValueStore): Array<SlotMeta | null> {
  const slots = emptyIndex();
  const raw = readRaw(store, INDEX_KEY);
  if (!raw.ok || raw.value === null) return slots;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.value);
  } catch {
    return slots;
  }
  if (!Array.isArray(parsed)) return slots;
  for (let i = 0; i < QUICK_SLOT_COUNT; i++) {
    const item = parsed[i];
    if (!item || typeof item !== 'object') continue;
    const savedAt = 'savedAt' in item ? item.savedAt : undefined;
    const generation = 'generation' in item ? item.generation : undefined;
    if (typeof savedAt !== 'string' || typeof generation !== 'number' || !Number.isInteger(generation) || generation < 0) continue;
    slots[i] = { savedAt, generation };
  }
  return slots;
}

function writeIndex(store: KeyValueStore, slots: Array<SlotMeta | null>): SlotWriteResult {
  return writeRaw(store, INDEX_KEY, JSON.stringify(slots));
}

export function writeQuickSlot(store: KeyValueStore, slot: number, snapshot: RunSnapshot): SlotWriteResult {
  if (!isSlot(slot)) return { ok: false, code: 'unavailable' };
  const wrote = writeRaw(store, blobKey(slot), JSON.stringify(snapshot));
  if (!wrote.ok) return wrote;
  const slots = readSlotIndex(store);
  slots[slot - 1] = { savedAt: snapshot.savedAt, generation: snapshot.generation };
  const indexed = writeIndex(store, slots);
  if (!indexed.ok) {
    removeRaw(store, blobKey(slot));
    return indexed;
  }
  return { ok: true };
}

export function readQuickSlot(store: KeyValueStore, slot: number): SlotReadResult {
  if (!isSlot(slot)) return { ok: false, code: 'missing' };
  const raw = readRaw(store, blobKey(slot));
  if (!raw.ok) return raw;
  if (raw.value === null) {
    const slots = readSlotIndex(store);
    if (slots[slot - 1]) {
      slots[slot - 1] = null;
      writeIndex(store, slots);
    }
    return { ok: false, code: 'missing' };
  }
  return parseRunSnapshot(raw.value);
}
