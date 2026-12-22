import { useEffect, useState } from 'react';
import { resolveLayoutMode, type LayoutMode } from './layoutMode';

function readLayoutMode(): LayoutMode {
  if (typeof window === 'undefined') return 'desktop';
  return resolveLayoutMode(window.innerWidth, window.innerHeight);
}

export function useLayoutMode(): LayoutMode {
  const [mode, setMode] = useState<LayoutMode>(readLayoutMode);

  useEffect(() => {
    const update = () => setMode(readLayoutMode());
    update();
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  return mode;
}
