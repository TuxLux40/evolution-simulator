/**
 * Checkable references for the "real biology versus this model" copy.
 *
 * The sentences in the Learn panel are original text written for this app.
 * Do not paste passages from these pages into the repo. This project is MIT.
 * Serlo is CC BY-SA, so copying its wording would pull that license in with it.
 * Serlo is linked only.
 *
 * Framing follows Kattmann's didactic reconstruction: everyday ideas (evolution
 * has a goal, acquired traits are inherited, species are fixed types, life is a
 * ladder of progress) are named in plain language, not skipped. The biology
 * check is Spektrum's "Evolution" entry, Campbell Biologie (12th updated German
 * edition, Pearson 2025), and Storch, Welsch, and Wink, Evolutionsbiologie
 * (3rd ed., Springer 2013). IPN EvoPrime is the pointer for how early those
 * everyday ideas show up.
 */

export interface LearningSource {
  id: string;
  href: string;
  labelKey: string;
}

export const LEARNING_SOURCES: readonly LearningSource[] = [
  {
    id: 'kattmann',
    href: 'https://uol.de/ulrich-kattmann/schwerpunkte/didaktische-rekonstruktion',
    labelKey: 'learn.source.kattmann',
  },
  {
    id: 'evoprime',
    href: 'https://www.leibniz-ipn.de/de/forschen/projekte/evoprime',
    labelKey: 'learn.source.evoprime',
  },
  {
    id: 'spektrum',
    href: 'https://www.spektrum.de/lexikon/biologie/evolution/23154',
    labelKey: 'learn.source.spektrum',
  },
  {
    id: 'campbell',
    href: 'https://www.pearson.de/campbell-biologie-9783868944518',
    labelKey: 'learn.source.campbell',
  },
  {
    id: 'storch',
    href: 'https://link.springer.com/book/10.1007/978-3-642-32836-7',
    labelKey: 'learn.source.storch',
  },
  {
    id: 'serlo',
    href: 'https://de.serlo.org/biologie/23402/evolutionsbiologie',
    labelKey: 'learn.source.serlo',
  },
];
