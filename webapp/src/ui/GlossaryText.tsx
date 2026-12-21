import { useI18n } from '../i18n/I18nContext';
import { tokenizeGlossary } from '../content/glossary';
import type { TopicKey } from '../content/topics';

interface GlossaryTextProps {
  text: string;
  /** Terms for this topic stay plain text. */
  currentTopic: TopicKey | null;
  onOpenTopic: (topic: TopicKey) => void;
}

export function GlossaryText({ text, currentTopic, onOpenTopic }: GlossaryTextProps) {
  const { language, t } = useI18n();
  const segments = tokenizeGlossary(text, language, currentTopic);

  return segments.map((segment, index) => {
    if (segment.kind === 'text') return <span key={index}>{segment.text}</span>;
    const topicTitle = t(`topic.${segment.topic}.title`);
    return (
      <button
        key={index}
        type="button"
        className="glossary-link"
        onClick={() => onOpenTopic(segment.topic)}
        aria-label={t('glossary.openTopic', { term: segment.text, topic: topicTitle })}
      >
        {segment.text}
      </button>
    );
  });
}
