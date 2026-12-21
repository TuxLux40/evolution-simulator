import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { TOPIC_MISCONCEPTION, TOPIC_ORDER, type TopicKey } from '../content/topics';
import { LEARNING_SOURCES } from '../content/sources';
import { GlossaryText } from './GlossaryText';

interface LearnPanelProps {
  initialTopic: TopicKey | null;
  onClose: () => void;
}

export function LearnPanel({ initialTopic, onClose }: LearnPanelProps) {
  const { t } = useI18n();
  // App remounts this panel when the requested topic changes (`key` on the
  // element). Browsing the topic list after that stays inside this instance.
  const [activeTopic, setActiveTopic] = useState<TopicKey>(initialTopic ?? TOPIC_ORDER[0]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingHeadingFocus = useRef(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!pendingHeadingFocus.current) return;
    pendingHeadingFocus.current = false;
    headingRef.current?.focus();
  }, [activeTopic]);

  const openTopicFromText = (topic: TopicKey) => {
    pendingHeadingFocus.current = true;
    setActiveTopic(topic);
  };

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
          <h2 ref={headingRef} tabIndex={-1}>
            {t(`topic.${activeTopic}.title`)}
          </h2>
          <p className="tagline">
            <GlossaryText text={t(`topic.${activeTopic}.tagline`)} currentTopic={activeTopic} onOpenTopic={openTopicFromText} />
          </p>
          <p>
            <GlossaryText text={t(`topic.${activeTopic}.body`)} currentTopic={activeTopic} onOpenTopic={openTopicFromText} />
          </p>
          <div className="in-sim">
            <h3>{t('learn.inSimLabel')}</h3>
            <p>
              <GlossaryText text={t(`topic.${activeTopic}.inSim`)} currentTopic={activeTopic} onOpenTopic={openTopicFromText} />
            </p>
          </div>
          <section className="real-biology" aria-labelledby="learn-real-biology">
            <h3 id="learn-real-biology">{t('learn.realBiologyLabel')}</h3>
            <p>
              <GlossaryText text={t(`topic.${activeTopic}.realBiology`)} currentTopic={activeTopic} onOpenTopic={openTopicFromText} />
            </p>
          </section>
          <aside className="misconception" aria-labelledby="learn-misconception" data-misconception={TOPIC_MISCONCEPTION[activeTopic]}>
            <h3 id="learn-misconception">{t('learn.misconceptionLabel')}</h3>
            <p>
              <GlossaryText text={t(`topic.${activeTopic}.misconception`)} currentTopic={activeTopic} onOpenTopic={openTopicFromText} />
            </p>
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
