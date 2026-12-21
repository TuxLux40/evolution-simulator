import { useEffect } from 'react';
import { useI18n } from '../i18n/I18nContext';
import type { TopicKey } from '../content/topics';
import type { VisibleHint } from '../learn/eventHints';

interface EventHintProps {
  hint: VisibleHint;
  onOpenTopic: (topic: TopicKey) => void;
  onDismiss: () => void;
  onMute: () => void;
}

/** A small note over the world. It does not cover the screen and does not take focus. */
export function EventHint({ hint, onOpenTopic, onDismiss, onMute }: EventHintProps) {
  const { t } = useI18n();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // The Learn panel is the top layer. Escape closes that first; a second
      // Escape dismisses the hint, so closing an article does not silence this hint type.
      if (event.key === 'Escape' && !document.querySelector('[role="dialog"]')) onDismiss();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onDismiss]);

  return (
    <aside className="event-hint" role="status" aria-live="polite" data-hint-type={hint.type}>
      <p className="event-hint-kicker">{t('hint.regionLabel')}</p>
      <p>{t(hint.messageKey, hint.vars)}</p>
      <div className="event-hint-actions">
        <button type="button" className="primary" onClick={() => onOpenTopic(hint.topic)}>
          {t('hint.openTopic', { topic: t(`topic.${hint.topic}.title`) })}
        </button>
        <button type="button" onClick={onDismiss}>
          {t('hint.dismiss')}
        </button>
        <button type="button" className="secondary" onClick={onMute}>
          {t('hint.mute')}
        </button>
      </div>
    </aside>
  );
}
