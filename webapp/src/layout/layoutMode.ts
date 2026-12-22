export type LayoutMode = 'phone' | 'foldable' | 'desktop';

export type CompactPane = 'world' | 'controls' | 'stats' | 'journal' | 'experiments' | 'inspector';

export const PHONE_MAX_WIDTH = 699;
export const DESKTOP_MIN_WIDTH = 1200;
export const SHORT_VIEWPORT_MAX_HEIGHT = 520;

export function resolveLayoutMode(width: number, height: number): LayoutMode {
  if (width >= DESKTOP_MIN_WIDTH) return 'desktop';
  if (height <= SHORT_VIEWPORT_MAX_HEIGHT) {
    return width > PHONE_MAX_WIDTH ? 'foldable' : 'phone';
  }
  if (width <= PHONE_MAX_WIDTH) return 'phone';
  return 'foldable';
}

export function showsCompactChrome(mode: LayoutMode): boolean {
  return mode !== 'desktop';
}

export function compactPaneAfterCreatureSelect(_current: CompactPane): CompactPane {
  return 'inspector';
}

export function compactPaneForLayout(mode: LayoutMode, pane: CompactPane): CompactPane {
  if (mode === 'foldable' && pane === 'world') return 'stats';
  return pane;
}
