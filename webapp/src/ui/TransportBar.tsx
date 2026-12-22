import { useI18n, LANGUAGES } from '../i18n/I18nContext';
import type { Language } from '../i18n/translations';

interface TransportBarProps {
  running: boolean;
  stepsPerFrame: number;
  hintsMuted: boolean;
  onPlayPause: () => void;
  onStep: () => void;
  onResetRun: () => void;
  onSpeedChange: (stepsPerFrame: number) => void;
  onToggleHints: () => void;
  onOpenLearn: () => void;
}

export function TransportBar({
  running,
  stepsPerFrame,
  hintsMuted,
  onPlayPause,
  onStep,
  onResetRun,
  onSpeedChange,
  onToggleHints,
  onOpenLearn,
}: TransportBarProps) {
  const { language, setLanguage, t } = useI18n();
  const speedLabel =
    stepsPerFrame > 1 ? t('controls.simSpeedPlural', { n: stepsPerFrame }) : t('controls.simSpeedSingular', { n: stepsPerFrame });

  return (
    <div className="transport-bar" role="toolbar" aria-label={t('layout.transport')}>
      <button type="button" onClick={onPlayPause}>
        {running ? t('controls.pause') : t('controls.play')}
      </button>
      <button type="button" onClick={onStep} disabled={running}>
        {t('controls.step')}
      </button>
      <label className="transport-speed">
        <span>{t('layout.speed')}</span>
        <input
          type="range"
          min={1}
          max={20}
          step={1}
          value={stepsPerFrame}
          aria-label={t('controls.simSpeed')}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
        />
        <span className="transport-speed-value">{speedLabel}</span>
      </label>
      <button type="button" className="secondary" onClick={onResetRun}>
        {t('controls.restartRun')}
      </button>
      <select aria-label={t('header.language')} value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
        {Object.entries(LANGUAGES).map(([code, label]) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </select>
      <button type="button" className={hintsMuted ? 'secondary' : 'active'} aria-pressed={!hintsMuted} onClick={onToggleHints}>
        {t(hintsMuted ? 'hint.toggleOff' : 'hint.toggleOn')}
      </button>
      <button type="button" className="learn-button" onClick={onOpenLearn}>
        {t('learn.button')}
      </button>
    </div>
  );
}
