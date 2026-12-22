import { describe, expect, it } from 'vitest';
import {
  DESKTOP_MIN_WIDTH,
  PHONE_MAX_WIDTH,
  SHORT_VIEWPORT_MAX_HEIGHT,
  compactPaneAfterCreatureSelect,
  compactPaneForLayout,
  resolveLayoutMode,
  showsCompactChrome,
} from './layoutMode';

describe('resolveLayoutMode', () => {
  it('uses the phone layout on the Pixel 9 Pro Fold cover display', () => {
    expect(resolveLayoutMode(412, 915)).toBe('phone');
  });

  it('keeps the phone layout on narrow screens down to 360px', () => {
    expect(resolveLayoutMode(360, 800)).toBe('phone');
  });

  it('uses the foldable layout on the unfolded inner display', () => {
    expect(resolveLayoutMode(828, 852)).toBe('foldable');
  });

  it('uses a two-pane foldable layout on folded landscape', () => {
    expect(resolveLayoutMode(915, 412)).toBe('foldable');
  });

  it('keeps the desktop layout at 1200px and wider', () => {
    expect(resolveLayoutMode(1200, 800)).toBe('desktop');
    expect(resolveLayoutMode(1440, 900)).toBe('desktop');
  });

  it('treats the 700–1199px band as foldable when the viewport is tall enough', () => {
    expect(resolveLayoutMode(PHONE_MAX_WIDTH + 1, 800)).toBe('foldable');
    expect(resolveLayoutMode(DESKTOP_MIN_WIDTH - 1, 800)).toBe('foldable');
  });

  it('uses the phone layout for short and narrow landscape screens', () => {
    expect(resolveLayoutMode(640, SHORT_VIEWPORT_MAX_HEIGHT)).toBe('phone');
  });
});

describe('compact pane state', () => {
  it('opens the inspector pane when a creature is selected on compact layouts', () => {
    expect(compactPaneAfterCreatureSelect('controls')).toBe('inspector');
    expect(compactPaneAfterCreatureSelect('world')).toBe('inspector');
  });

  it('maps the world pane to stats when moving from phone to foldable', () => {
    expect(compactPaneForLayout('foldable', 'world')).toBe('stats');
    expect(compactPaneForLayout('phone', 'world')).toBe('world');
    expect(compactPaneForLayout('foldable', 'journal')).toBe('journal');
  });

  it('shows compact chrome on phone and foldable layouts only', () => {
    expect(showsCompactChrome('phone')).toBe(true);
    expect(showsCompactChrome('foldable')).toBe(true);
    expect(showsCompactChrome('desktop')).toBe(false);
  });
});
