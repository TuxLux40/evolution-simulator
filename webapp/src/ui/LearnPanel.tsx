import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { TOPIC_MISCONCEPTION, TOPIC_ORDER, type TopicKey } from '../content/topics';
import { LEARNING_SOURCES } from '../content/sources';

interface LearnPanelProps {
  initialTopic: TopicKey | null;
  onClose: () => void;
}

export function LearnPanel({ initialTopic, onClose }: LearnPanelProps) {
  const { t } = useI18n();
  // App remounts this panel when the requested topic changes (`key` on the
  // element). Browsing the topic list after that stays inside this instance.
  const [activeTopic, setActiveTopic] = useState<TopicKey>(initialTopic ?? TOPIC_ORDER[0]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="learn-modal-backdrop" onClick={onClose}>
      <div className="learn-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={t('learn.title')}>
        <nav className="learn-modal-nav">
          {TOPIC_ORDER.map((topic) => (
            <button key={topic} className={topic === activeTopic ? 'active' : ''} onClick={() => setActiveTopic(topic)}>
              {t(`topic.${topic}.title`)}
            </button>
          ))}
        </nav>
        <div className="learn-modal-content">
          <h2>{t(`topic.${activeTopic}.title`)}</h2>
          <p className="tagline">{t(`topic.${activeTopic}.tagline`)}</p>
          <p>{t(`topic.${activeTopic}.body`)}</p>
          <div className="in-sim">
            <h3>{t('learn.inSimLabel')}</h3>
            <p>{t(`topic.${activeTopic}.inSim`)}</p>
          </div>
          <section className="real-biology" aria-labelledby="learn-real-biology">
            <h3 id="learn-real-biology">{t('learn.realBiologyLabel')}</h3>
            <p>{t(`topic.${activeTopic}.realBiology`)}</p>
          </section>
          <aside className="misconception" aria-labelledby="learn-misconception" data-misconception={TOPIC_MISCONCEPTION[activeTopic]}>
            <h3 id="learn-misconception">{t('learn.misconceptionLabel')}</h3>
            <p>{t(`topic.${activeTopic}.misconception`)}</p>
          </aside>
          <footer className="learn-sources">
            <h3>{t('learn.sourcesLabel')}</h3>
            <ul>
              {LEARNING_SOURCES.map((source) => (
                <li key={source.id}>
                  <a href={source.href} target="_blank" rel="noopener noreferrer">
                    {t(source.labelKey)}
                    <span className="visually-hidden"> ({t('learn.sourceNewTab')})</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="learn-sources-note">{t('learn.sourcesNote')}</p>
          </footer>
        </div>
        <button className="learn-modal-close" onClick={onClose} aria-label={t('learn.close')}>
          ✕
        </button>
      </div>
    </div>
  );
}
