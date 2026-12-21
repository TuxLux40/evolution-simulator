// Tiny key/value seam so notes and saved runs can use the browser's
// localStorage in the app and a plain map in tests. Failures stay typed:
// a full disk is not the same thing as a browser that refuses storage.

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type StorageProblem = 'unavailable' | 'quota';

export function classifyStorageError(err: unknown): StorageProblem {
  const name = err && typeof err === 'object' && 'name' in err ? String(err.name) : '';
  const code = err && typeof err === 'object' && 'code' in err ? Number(err.code) : NaN;
  if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || code === 22) return 'quota';
  return 'unavailable';
}

export class MemoryStore implements KeyValueStore {
  private readonly map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

export function browserStore(): KeyValueStore {
  return {
    getItem(key) {
      return localStorage.getItem(key);
    },
    setItem(key, value) {
      localStorage.setItem(key, value);
    },
    removeItem(key) {
      localStorage.removeItem(key);
    },
  };
}

export function readRaw(store: KeyValueStore, key: string): { ok: true; value: string | null } | { ok: false; code: StorageProblem } {
  try {
    return { ok: true, value: store.getItem(key) };
  } catch (err) {
    return { ok: false, code: classifyStorageError(err) };
  }
}

export function writeRaw(store: KeyValueStore, key: string, value: string): { ok: true } | { ok: false; code: StorageProblem } {
  try {
    store.setItem(key, value);
    return { ok: true };
  } catch (err) {
    return { ok: false, code: classifyStorageError(err) };
  }
}

export function removeRaw(store: KeyValueStore, key: string): void {
  try {
    store.removeItem(key);
  } catch {
    // Dropping a key is best-effort. The note or slot that pointed at it is already going away.
  }
}
