import { useState } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { GlossaryText } from './GlossaryText';
import {
  EXPERIMENT_CARDS,
  EXPERIMENT_SEED,
  experimentTextKey,
  type ExperimentCardDefinition,
  type ExperimentId,
} from '../content/experiments';
import type { TopicKey } from '../content/topics';
import type { SimParams } from '../sim/params';

interface ExperimentCardsProps {
  onOpenLearn: (topic: TopicKey) => void;
  onApplyLive: (patch: Partial<SimParams>) => void;
  onApplyRestart: (patch: Partial<SimParams>) => void;
  defaultOpen?: boolean;
}

function setupVars(id: ExperimentId, setup: Partial<SimParams>): Record<string, number> | undefined {
  switch (id) {
    case 'reproductionSeed':
      return { seed: typeof setup.rngSeed === 'number' ? setup.rngSeed : EXPERIMENT_SEED };
    case 'mutationRate':
    case 'survivalRule':
    case 'terrainTemperature':
    case 'barriers':
      return undefined;
    default: {
      const unreachable: never = id;
      throw new Error(`Unknown experiment ${String(unreachable)}`);
    }
  }
}

function ExperimentCard({
  card,
  onOpenLearn,
  onApplyLive,
  onApplyRestart,
}: {
  card: ExperimentCardDefinition;
  onOpenLearn: (topic: TopicKey) => void;
  onApplyLive: (patch: Partial<SimParams>) => void;
  onApplyRestart: (patch: Partial<SimParams>) => void;
}) {
  const { t } = useI18n();
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const headingId = `experiment-${card.id}-title`;
  const explanationId = `experiment-${card.id}-explanation`;
  const vars = setupVars(card.id, card.setup);
  const chips = [t(experimentTextKey(card.id, 'chip1')), t(experimentTextKey(card.id, 'chip2')), t(experimentTextKey(card.id, 'chip3'))];

  return (
    <article className="experiment-card" aria-labelledby={headingId}>
      <h3 id={headingId}>
        <GlossaryText text={t(experimentTextKey(card.id, 'question'), vars)} currentTopic={null} onOpenTopic={onOpenLearn} />
      </h3>
      <p>
        <GlossaryText text={t(experimentTextKey(card.id, 'setup'), vars)} currentTopic={null} onOpenTopic={onOpenLearn} />
      </p>
      <p className="experiment-control">
        <span className="experiment-kicker">{t('experiments.controlLabel')}: </span>
        <GlossaryText text={t(experimentTextKey(card.id, 'control'))} currentTopic={null} onOpenTopic={onOpenLearn} />
      </p>
      <button
        type="button"
        className="secondary experiment-try"
        onClick={() => (card.restarts ? onApplyRestart(card.setup) : onApplyLive(card.setup))}
        aria-label={`${t('experiments.trySetup')}: ${t(experimentTextKey(card.id, 'control'))}`}
      >
        {t('experiments.trySetup')}
      </button>

      <section className="experiment-step" aria-label={t('experiments.predict')}>
        <h4>{t('experiments.predict')}</h4>
        <ul>
          <li>
            <GlossaryText text={t(experimentTextKey(card.id, 'predict1'))} currentTopic={null} onOpenTopic={onOpenLearn} />
          </li>
          <li>
            <GlossaryText text={t(experimentTextKey(card.id, 'predict2'))} currentTopic={null} onOpenTopic={onOpenLearn} />
          </li>
        </ul>
        <div className="experiment-chips" role="group" aria-label={t('experiments.guesses')}>
          {chips.map((chip, index) => (
            <button
              key={chip}
              type="button"
              aria-pressed={guess === index}
              onClick={() => setGuess((current) => (current === index ? null : index))}
            >
              {chip}
            </button>
          ))}
        </div>
        <p className="hint">{t('experiments.notScored')}</p>
      </section>

      <section className="experiment-step" aria-label={t('experiments.observe')}>
        <h4>{t('experiments.observe')}</h4>
        <p>
          <GlossaryText text={t(experimentTextKey(card.id, 'observe'))} currentTopic={null} onOpenTopic={onOpenLearn} />
        </p>
      </section>

      <section className="experiment-step" aria-label={t('experiments.explain')}>
        <h4>{t('experiments.explain')}</h4>
        <button
          type="button"
          className="secondary"
          aria-expanded={explanationOpen}
          aria-controls={explanationId}
          onClick={() => setExplanationOpen((open) => !open)}
        >
          {explanationOpen ? t('experiments.hideExplanation') : t('experiments.showExplanation')}
        </button>
        {explanationOpen && (
          <div id={explanationId} className="experiment-explanation" role="region">
            <p>
              <GlossaryText text={t(experimentTextKey(card.id, 'explain'), vars)} currentTopic={null} onOpenTopic={onOpenLearn} />
            </p>
            <div className="experiment-topics">
              <span className="experiment-kicker">{t('experiments.related')}: </span>
              {card.topics.map((topic) => (
                <button key={topic} type="button" className="link-button" onClick={() => onOpenLearn(topic)}>
                  {t(`topic.${topic}.title`)}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </article>
  );
}

/** Collapsed by default. Opening or ignoring a card never blocks another one. */
export function ExperimentCards({ onOpenLearn, onApplyLive, onApplyRestart, defaultOpen = false }: ExperimentCardsProps) {
  const { t } = useI18n();

  return (
    <details className="experiment-drawer" {...(defaultOpen ? { open: true } : {})}>
      <summary>{t('experiments.title')}</summary>
      <div className="experiment-drawer-body">
        <p className="experiment-intro">{t('experiments.intro')}</p>
        <ul className="experiment-list">
          {EXPERIMENT_CARDS.map((card) => (
            <li key={card.id}>
              <ExperimentCard card={card} onOpenLearn={onOpenLearn} onApplyLive={onApplyLive} onApplyRestart={onApplyRestart} />
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
