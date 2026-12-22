import { useI18n } from '../i18n/I18nContext';
import type { CompactPane, LayoutMode } from '../layout/layoutMode';

const PHONE_PANES: CompactPane[] = ['world', 'controls', 'stats', 'journal', 'experiments'];
const FOLDABLE_PANES: CompactPane[] = ['controls', 'stats', 'journal', 'experiments'];

interface CompactPaneTabsProps {
  mode: LayoutMode;
  pane: CompactPane;
  onChange: (pane: CompactPane) => void;
}

export function CompactPaneTabs({ mode, pane, onChange }: CompactPaneTabsProps) {
  const { t } = useI18n();
  const panes = mode === 'phone' ? PHONE_PANES : FOLDABLE_PANES;
  const active = pane === 'inspector' ? 'stats' : pane;

  return (
    <nav className={`pane-tabs pane-tabs-${mode}`} aria-label={t('layout.panes')}>
      {panes.map((id) => (
        <button
          key={id}
          type="button"
          className={active === id ? 'active' : ''}
          aria-pressed={active === id}
          onClick={() => onChange(id)}
        >
          {t(`layout.pane.${id}`)}
        </button>
      ))}
    </nav>
  );
}
