// Flat key -> string dictionaries, one per supported language. Keys are
// looked up via useI18n().t('some.key'); English is the fallback for any
// key missing from another language.
//
// Not translated (documented scope limit, see webapp/README.md): the
// sensor/action names used only as compact labels inside the technical
// brain-diagram SVG.

export type Language = 'en' | 'de';

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    'app.title': 'Evolution Simulator',
    'app.tagline': 'Interactive natural-selection sandbox — a web port of biosim4. Tune the world, watch generations evolve, live.',
    'app.runComplete': 'Run complete — reached generation {gen}.',
    'app.run50More': 'Run 50 more',
    'app.removeLimit': 'Remove limit',

    'header.themeLight': 'Light',
    'header.themeDark': 'Dark',
    'header.themeSystem': 'System',
    'header.language': 'Language',

    'layout.transport': 'Simulation controls',
    'layout.speed': 'Speed',
    'layout.panes': 'Panels',
    'layout.pane.world': 'World',
    'layout.pane.controls': 'Controls',
    'layout.pane.stats': 'Stats',
    'layout.pane.journal': 'Journal',
    'layout.pane.experiments': 'What if…?',
    'layout.closePane': 'Close panel',

    'controls.title': 'Controls',
    'controls.pause': 'Pause',
    'controls.play': 'Play',
    'controls.step': 'Step',
    'controls.restartRun': 'Restart run',
    'controls.simSpeed': 'Simulation speed',
    'controls.simSpeedSingular': '{n} step/frame',
    'controls.simSpeedPlural': '{n} steps/frame',
    'controls.maxGenerations': 'Max generations (0 = unlimited)',

    'controls.computeBackend': 'Compute backend',
    'controls.cpu': 'CPU',
    'controls.gpu': 'GPU',
    'controls.gpuChecking': '(checking…)',
    'controls.gpuUnavailable': '(unavailable)',
    'controls.gpuTitleUnavailable': 'WebGPU is not available in this browser',
    'controls.gpuTitleAvailable': "Batches neural-net evaluation for the whole population on the GPU",
    'controls.gpuHint':
      "GPU batches every creature's neural-net evaluation into one compute dispatch per step. It pays off most at large populations; for small ones CPU is usually faster.",

    'controls.selectionChallenge': 'Selection challenge',
    'controls.challengeHint': 'Determines which creatures survive to reproduce at the end of each generation. Takes effect next generation.',
    'controls.survivorPreview': "Preview who'd survive right now",

    'controls.barriers': 'Barriers',

    'controls.terrain': 'Terrain',
    'controls.terrainHint':
      'Cold terrain (blue) slows movement, hot terrain (amber) speeds it up -- a stand-in for snow/mud/elevation. Never blocks outright the way barriers do. Creatures can sense their current terrain temperature.',

    'controls.genetics': 'Genetics',
    'controls.mutationRate': 'Point mutation rate',
    'controls.sexualReproduction': 'Sexual reproduction (two parents)',
    'controls.biasByFitness': 'Bias parent choice by fitness',
    'controls.allowKilling': 'Allow killing neighbors',
    'controls.killTrueRng': 'Kill decisions use true RNG (drand/Cloudflare)',
    'controls.killTrueRngHint':
      'Each kill roll draws from a stream reseeded from a real drand beacon fetch at the start of every generation (falls back to the previous seed if the fetch fails).',

    'controls.sensing': 'Sensing',
    'controls.popSensorRadius': 'Population sensor radius',
    'controls.pheromoneSensorRadius': 'Pheromone sensor radius',
    'controls.showPheromones': 'Show pheromone overlay',

    'controls.export': 'Export',
    'controls.pngSnapshot': 'PNG snapshot',
    'controls.configJson': 'Config (JSON)',
    'controls.statsCsv': 'Stats (CSV)',
    'controls.stopRecording': '⏹ Stop recording',
    'controls.recordVideo': '⏺ Record video (WebM)',

    'controls.worldPopulation': 'World & population (requires restart)',
    'controls.worldWidth': 'World width',
    'controls.worldHeight': 'World height',
    'controls.population': 'Population',
    'controls.initialGenomeLength': 'Initial genome length',
    'controls.maxGenomeLength': 'Max genome length',
    'controls.maxNeurons': 'Max internal neurons',
    'controls.deterministicRng': 'Deterministic (seeded) RNG',
    'controls.rngSeed': 'RNG seed',
    'controls.fetchTrueSeed': '🎲 True random seed (drand/Cloudflare)',
    'controls.fetchingSeed': 'Fetching…',
    'controls.fetchSeedError': "Couldn't reach the randomness beacon — check your connection and try again.",
    'controls.applyRestart': 'Apply & restart',

    'journal.summary': 'Observation journal (optional)',
    'journal.intro': 'A private notebook on this computer. Nothing here is sent anywhere. Leave it closed if you do not want it.',
    'journal.changed': 'What I changed …',
    'journal.changedPlaceholder': 'For example: I raised the mutation rate.',
    'journal.expect': 'What I expect …',
    'journal.expectPlaceholder': 'For example: I expect more variety, and fewer creatures that cope well.',
    'journal.saw': 'What I saw …',
    'journal.sawPlaceholder': 'For example: The survivor curve bounced around and then fell.',
    'journal.explain': 'How I explain it …',
    'journal.explainPlaceholder': 'For example: High mutation keeps breaking brains that were working.',
    'journal.keepWorld': 'Also keep a copy of this world with the note (only in this browser)',
    'journal.save': 'Save note',
    'journal.edit': 'Edit',
    'journal.update': 'Update note',
    'journal.cancel': 'Cancel',
    'journal.editing': 'Editing the note from {when}.',
    'journal.exportJson': 'Export JSON',
    'journal.exportMarkdown': 'Export Markdown',
    'journal.importJson': 'Import JSON',
    'journal.importFile': 'Choose a journal file',
    'journal.empty': 'No notes yet. Write one above if you want to. Leaving this closed is fine too.',
    'journal.delete': 'Delete',
    'journal.confirmDelete': 'Delete this note?',
    'journal.keep': 'Keep',
    'journal.useSettings': 'Start again with these settings',
    'journal.useSettingsHint': 'Starts a new run with the same knobs and, when the note has one, the same seed. The old creatures are not brought back.',
    'journal.notRepeatable': 'This note was taken during a run that was not repeatable. Starting again uses the same knobs, with a new shuffle.',
    'journal.loadWorld': 'Load the saved world',
    'journal.removeWorld': 'Remove saved world',
    'journal.contextGeneration': 'Generation {generation}, step {step}.',
    'journal.contextRule': 'Survival rule: {rule}.',
    'journal.contextMutation': 'Mutation: {rate}.',
    'journal.contextSexual': 'Reproduction: two parents.',
    'journal.contextAsexual': 'Reproduction: one parent.',
    'journal.contextSeed': 'Repeatable seed: {seed}.',
    'journal.contextNotSeeded': 'Not a repeatable run.',
    'journal.survivorLast': 'Last generation: {count} of {population} survived ({percent}%).',
    'journal.survivorAlive': 'Right now: {count} of {population} are alive ({percent}%).',
    'journal.saved': 'Note saved in this browser.',
    'journal.imported': 'Imported {count} notes.',
    'journal.importedPartial': 'Imported {count} notes. A copied world did not fit in this browser, so only the words were kept.',
    'journal.attachmentSkipped': 'The note is saved, but this browser had no room for a copy of the world. You can still download the world as a file.',
    'journal.storageUnavailable': 'This browser is not keeping local notes. You can still export a file before you leave.',
    'journal.storageCorrupt': 'The notes stored in this browser could not be read. Import a backup if you have one. Saving a new note replaces the unreadable copy.',
    'journal.worldMissing': 'This note points at a saved world, but the copy is not in this browser anymore.',
    'journal.markdownTitle': 'Observation journal',
    'journal.error.notJson': 'That file is not readable as a journal. Your notes were not changed.',
    'journal.error.notObject': 'That file is not a journal. Your notes were not changed.',
    'journal.error.badSchema': 'That file is not an observation journal from this app. Your notes were not changed.',
    'journal.error.unsupportedVersion': 'That journal is from a newer version of the app, so it cannot be opened here. Your notes were not changed.',
    'journal.error.badEntries': 'That journal’s notes are missing or damaged. Your notes were not changed.',
    'journal.error.badAttachment': 'A world attached to a note in that file is damaged. Your notes were not changed.',

    'run.title': 'Save and load a run',
    'run.hint': 'The file stays on your computer. It stores the settings, the creatures, and where the run left off. Nothing is uploaded.',
    'run.saveFile': 'Save run (JSON)',
    'run.loadFile': 'Load run (JSON)',
    'run.loadFileInput': 'Choose a saved run file',
    'run.slots': 'Quick slots in this browser',
    'run.saveSlot': 'Save slot {n}',
    'run.loadSlot': 'Load slot {n}',
    'run.slotEmpty': 'Slot {n} is empty',
    'run.slotMeta': 'Slot {n}: generation {generation}, {when}',
    'run.savedFile': 'Run saved as a file.',
    'run.savedSlot': 'Saved in slot {n} in this browser.',
    'run.loaded': 'Loaded the run at generation {generation}.',
    'run.slotMissing': 'That slot is empty.',
    'run.quota': 'This browser has no room left for another saved run. Download a file instead.',
    'run.storageUnavailable': 'This browser cannot keep a saved run. Download a file instead.',
    'run.gpuFallback': 'This save asked for the graphics card. This browser does not have it, so the same creatures continue on the processor.',
    'run.error.notJson': 'That file is not readable as JSON. The running world was not changed.',
    'run.error.notObject': 'That file is not a saved run. The running world was not changed.',
    'run.error.badSchema': 'That file is not a run saved by this app. The running world was not changed.',
    'run.error.unsupportedVersion': 'That save is from a newer version of the app, so it cannot be opened here. The running world was not changed.',
    'run.error.badParams': 'That save’s settings are missing or out of range. The running world was not changed.',
    'run.error.badClock': 'That save’s generation clock does not make sense. The running world was not changed.',
    'run.error.badRng': 'That save’s random-number state is damaged. The running world was not changed.',
    'run.error.badLayout': 'That save’s walls, ground, or scent trails are damaged. The running world was not changed.',
    'run.error.badIndividuals': 'That save’s creatures are missing or do not fit the world. The running world was not changed.',
    'run.error.badLineage': 'That save’s family records are damaged. The running world was not changed.',
    'run.error.unexpected': 'Loading stopped partway through. Pause, switch to the processor, and try the file again.',

    'stats.title': 'Stats',
    'stats.generation': 'Generation',
    'stats.step': 'Step',
    'stats.alive': 'Alive',
    'stats.lastGenSurvivors': 'Last gen survivors',
    'stats.survivorsPerGeneration': 'Survivors per generation',

    'inspector.creature': 'Creature #{uid}',
    'inspector.noLongerTracked': 'No longer tracked (its generation has ended).',
    'inspector.following': '📍 Following',
    'inspector.follow': '📍 Follow',
    'inspector.status': 'Status',
    'inspector.alive': 'Alive',
    'inspector.dead': 'Dead',
    'inspector.generation': 'Generation',
    'inspector.age': 'Age',
    'inspector.ageSteps': '{n} steps',
    'inspector.location': 'Location',
    'inspector.birthLocation': 'Birth location',
    'inspector.migrationDistance': 'Migration distance',
    'inspector.genomeLength': 'Genome length',
    'inspector.genomeLengthGenes': '{n} genes',
    'inspector.neuronsConnections': 'Neurons / connections',
    'inspector.responsiveness': 'Responsiveness',
    'inspector.lineage': 'Lineage',
    'inspector.originalGeneration': 'Original generation -- no parents.',
    'inspector.parentsGone': 'Parents no longer in the lineage log.',
    'inspector.genLabel': 'gen {gen} · #{uid}',
    'inspector.view': 'view',
    'inspector.directParents': 'Direct parents: #{p1}',
    'inspector.directParentsSecond': ', #{p2}',
    'inspector.asexual': ' (asexual)',
    'inspector.brain': 'Brain',
    'inspector.exportSvg': 'export SVG',
    'inspector.neuronEditHintCpu':
      "Click a neuron to pin it at a fixed value -- it'll stop reacting to its inputs for the rest of this creature's life.",
    'inspector.neuronEditHintGpu':
      'The diagram shows each neuron\'s live output. Pinning from this panel needs the CPU backend; a pin set there still holds after switching to GPU.',
    'inspector.neuronLabel': 'Neuron #{n}',
    'inspector.pinned': 'Pinned',
    'inspector.driven': 'Driven',
    'inspector.undriven': 'Undriven (bias)',
    'inspector.pinThisNeuron': 'Pin this neuron',
    'inspector.fixedOutputValue': 'Fixed output value',

    'learn.button': '📖 Learn',
    'learn.close': 'Close',
    'learn.title': 'Evolutionary concepts',
    'learn.subtitle': "What's actually happening in this simulation, explained.",
    'learn.inSimLabel': 'In this simulator',

    'challengeOption.0': 'Circle (west quadrant)',
    'challengeOption.1': 'Right half',
    'challengeOption.2': 'Right quarter',
    'challengeOption.3': 'Neighbor count (string)',
    'challengeOption.4': 'Center, weighted',
    'challengeOption.40': 'Center, unweighted',
    'challengeOption.5': 'Any corner',
    'challengeOption.6': 'Any corner, weighted',
    'challengeOption.7': 'Migrate distance',
    'challengeOption.8': 'Center, sparse',
    'challengeOption.9': 'Left eighth',
    'challengeOption.10': 'Radioactive walls',
    'challengeOption.11': 'Against any wall',
    'challengeOption.12': 'Touch any wall, ever',
    'challengeOption.13': 'East-West eighths',
    'challengeOption.14': 'Near a barrier',
    'challengeOption.15': 'Pairs',
    'challengeOption.16': 'Visit barriers in sequence',
    'challengeOption.17': 'Altruism (sacrifice zone)',

    'barrierOption.0': 'None',
    'barrierOption.1': 'Vertical bar (fixed)',
    'barrierOption.2': 'Vertical bar (random)',
    'barrierOption.3': 'Five staggered blocks',
    'barrierOption.4': 'Horizontal bar',
    'barrierOption.5': 'Floating island (moves each gen)',
    'barrierOption.6': 'Sequence of spots',

    'terrainOption.0': 'None',
    'terrainOption.1': 'Temperature gradient (cold→hot)',
    'terrainOption.2': 'Cold patch (center, slow)',
    'terrainOption.3': 'Hot patch (center, fast)',
    'terrainOption.4': 'Alternating cold/hot bands',
    'terrainOption.5': 'Random hot/cold spots',

    'topic.naturalSelection.title': 'Natural Selection',
    'topic.naturalSelection.tagline': "Survival and reproduction aren't random — they're earned.",
    'topic.naturalSelection.body':
      "Natural selection is simply this: individuals whose traits help them survive and reproduce in their environment tend to leave more offspring than individuals whose traits don't. Over many generations, helpful traits become more common and harmful ones rarer — not because anyone is choosing them, but because the math of unequal reproduction adds up. No foresight or intention is involved; it's a purely statistical consequence of variation, heredity, and differential survival.",
    'topic.naturalSelection.inSim':
      "The Selection challenge you pick (e.g. 'Any corner, weighted') is the entire environment here — it's the only thing deciding who gets to become a parent at the end of each generation. Change it and watch which behaviors start winning.",

    'topic.genotypePhenotype.title': 'Genotype & Phenotype',
    'topic.genotypePhenotype.tagline': "The blueprint isn't the building.",
    'topic.genotypePhenotype.body':
      "An organism's genotype is its genetic code; its phenotype is the actual observable organism that code produces — its body, its behavior. The same genotype, expressed through development, can produce very different phenotypes depending on how the genes interact. Evolution acts on phenotypes (does this creature survive?) but only genotypes get passed on.",
    'topic.genotypePhenotype.inSim':
      "A creature's genome — a flat list of genes — is its genotype. Each gene wires one connection in a tiny neural network; that network, once built, is the creature's 'brain' — its phenotype. Click any creature and open its Brain panel to see its phenotype made visible.",

    'topic.mutation.title': 'Mutation',
    'topic.mutation.tagline': 'Where new variation comes from.',
    'topic.mutation.body':
      "Mutation is a random change to genetic material — a copying error during reproduction. Most mutations do nothing or are mildly harmful, but occasionally one improves an organism's fit to its environment. Mutation is the only process that creates genuinely new genetic variation; every other evolutionary mechanism just reshuffles or filters what mutation has already produced.",
    'topic.mutation.inSim':
      "The Point mutation rate slider controls how often a random bit flips in a gene when a child genome is created. Set it to 0% and evolution has nothing new to work with — populations will only ever recombine their starting variation. Push it too high, and useful adaptations get scrambled before they can spread.",

    'topic.reproduction.title': 'Sexual vs. Asexual Reproduction',
    'topic.reproduction.tagline': "One parent's copy, or two parents' remix.",
    'topic.reproduction.body':
      "Asexual reproduction copies one parent's genes directly (plus mutation). Sexual reproduction combines genes from two parents, creating new combinations of already-existing variation every generation — a major source of diversity that doesn't require waiting for new mutations. The tradeoff: it also breaks apart combinations of genes that were working well together.",
    'topic.reproduction.inSim':
      'Toggle Sexual reproduction to switch between the two. With it on, each child genome is spliced together from two parents (with a bias toward fitter parents if Bias parent choice by fitness is also on); with it off, each child is a mutated copy of a single parent.',

    'topic.selectionPressure.title': 'Selection Pressure',
    'topic.selectionPressure.tagline': "The shape of 'good enough' keeps changing.",
    'topic.selectionPressure.body':
      "Selection pressure is any environmental factor that makes some traits more likely to survive and reproduce than others — predation, climate, food scarcity, competition. A trait that's an advantage under one pressure can be a liability under another; there's no universally 'best' organism, only ones well-suited to their current pressures.",
    'topic.selectionPressure.inSim':
      "Every Selection challenge is a different selection pressure. 'Radioactive walls' rewards staying near the center; 'Migrate distance' rewards constant movement. Switch challenges mid-run and watch a population that was well-adapted suddenly struggle.",

    'topic.geneticDrift.title': 'Genetic Drift',
    'topic.geneticDrift.tagline': "Sometimes you just get unlucky.",
    'topic.geneticDrift.body':
      "Not every death is about fitness. Genetic drift is the random fluctuation of gene frequencies from generation to generation, purely by chance — a perfectly fit individual can still die in an accident, and a mediocre one can get lucky. Drift's effect is strongest in small populations, where a few random deaths can meaningfully shift the whole gene pool; in large populations, it tends to average out.",
    'topic.geneticDrift.inSim':
      "Shrink the Population slider way down and watch survivor counts swing wildly between generations even with the same challenge — that's drift dominating over selection. With thousands of individuals, the same challenge produces much smoother, more predictable trends.",

    'topic.neuroevolution.title': 'Neuroevolution',
    'topic.neuroevolution.tagline': 'Brains that evolve instead of learn.',
    'topic.neuroevolution.body':
      'Neuroevolution uses evolutionary algorithms — selection, mutation, recombination — to design neural networks, instead of the gradient-descent training used in most modern AI. No individual creature ever learns anything during its life; instead, entire populations of networks compete across generations, and the wiring that works gets inherited.',
    'topic.neuroevolution.inSim':
      "This whole simulator is a neuroevolution experiment. Every creature's genome directly encodes its neural net's connections and weights (see Genotype & Phenotype); nothing is trained — only bred.",

    'topic.stigmergy.title': 'Stigmergy (Pheromone Communication)',
    'topic.stigmergy.tagline': "Coordinating without talking — through the environment itself.",
    'topic.stigmergy.body':
      "Stigmergy is indirect coordination between individuals through traces they leave in a shared environment, rather than through direct signals to each other — the classic example is an ant pheromone trail, where each ant's marking influences the paths later ants choose, without any ant ever 'communicating' with another directly.",
    'topic.stigmergy.inSim':
      'The Emit pheromone action lets a creature deposit a scent trail at its location; the pheromone-related sensors let other creatures detect and follow it. Turn on the pheromone overlay to watch trails form and fade in real time.',

    'topic.kinSelection.title': 'Kin Selection & Altruism',
    'topic.kinSelection.tagline': 'Helping relatives can be a winning genetic strategy.',
    'topic.kinSelection.body':
      "A gene that makes an individual sacrifice itself to help relatives can still spread, because relatives share copies of that same gene — helping them reproduce is, genetically, a roundabout way of reproducing yourself. This is kin selection, and it's the leading explanation for altruistic behavior in nature, from alarm calls to worker ants that never reproduce themselves.",
    'topic.kinSelection.inSim':
      "The Altruism challenge splits the world into a 'sacrifice zone' and a 'spawning zone.' Individuals in the spawning zone become parents; ones in the sacrifice zone don't reproduce at all — a direct, simplified test of whether self-sacrificing behavior can still be favored.",

    'topic.adaptation.title': 'Adaptation to Environment',
    'topic.adaptation.tagline': 'The same trait can help here and hurt there.',
    'topic.adaptation.body':
      'Adaptation is the process by which a population becomes better suited to its local environment over generations, through selection acting on heritable variation. Different environments favor different traits — thick fur in the cold, thin fur in the heat — and populations spread across varied environments often diverge accordingly.',
    'topic.adaptation.inSim':
      "Terrain patches carry a temperature that changes movement speed — cold is slow, hot is fast — and creatures can directly sense it. Try the 'Temperature gradient' terrain and see whether movement strategies start differing between the cold and hot sides of the world.",

    'topic.bottleneck.title': 'Population Bottlenecks',
    'topic.bottleneck.tagline': 'When almost everyone dies, evolution nearly starts over.',
    'topic.bottleneck.body':
      "A population bottleneck is a sharp, temporary drop in population size — from a disaster, disease, or a sudden change in environment — that can wipe out most of a population's genetic variation in one stroke, even if the survivors are just the lucky ones rather than the fittest ones. Recovery from a severe bottleneck can leave a population far less genetically diverse than before, for many generations after.",
    'topic.bottleneck.inSim':
      'If a Selection challenge is harsh enough that zero individuals pass it in a generation, this simulator treats it as a total extinction and restarts from scratch with fresh random genomes — the most extreme bottleneck possible. Watch the Survivors per generation chart for a sudden crash to zero.',

    'topic.naturalSelection.realBiology':
      'In living nature, survival is not a single score at a timer. Weather, food, disease, and other animals all play a part, and success means leaving offspring over a whole life. Here, one challenge you pick is the entire environment, and it is checked only when the generation clock runs out. That pass-or-fail rule is a choice of this program, not a law of nature.',
    'topic.naturalSelection.misconception':
      'A common mix-up: the creatures look like they want the safe zone. They do not. Nothing in this world has a goal or a plan. Whoever happens to meet the rule has more children, and that is only a count. People sometimes call this mistake teleology — the idea that nature is aiming at something.',

    'topic.genotypePhenotype.realBiology':
      'A real genotype is a long DNA sequence. A body, development, and the surroundings turn that sequence into what you can see and measure, the phenotype. This model skips the body. Each gene is already one wire in a tiny brain, and the color on screen is only a fingerprint of those wires so related creatures look alike. The fixed list of sensors and actions is also a program limit: real animals are not built from that menu.',
    'topic.genotypePhenotype.misconception':
      'Touching a wall, or pinning a neuron in the inspector, can change what a creature does for the rest of its life. That change is not written back into the genes its children inherit. Acquired tweaks during a life are not inherited (the old idea called Lamarckism). Children get a copy of the gene list from birth, plus any random copying mistakes.',

    'topic.mutation.realBiology':
      'In cells, a mutation is a change in DNA as it is copied or repaired. Most changes do nothing or cause harm; a few matter later. Real rates are usually tiny per letter, and cells repair a lot of damage. The mutation slider is a model knob so you can see the effect. It is not a measured rate from any real species.',
    'topic.mutation.misconception':
      'Turning the rate up does not help creatures invent what they need. A mutation is a copying accident. It has no aim toward the survival zone and no idea what would be useful. Helpful changes are the rare ones that, by chance, leave more offspring later.',

    'topic.reproduction.realBiology':
      'Sex in living nature is more than splicing two lists. It usually means finding a mate, often two sexes, and whole chromosomes being shuffled. Many living things also reproduce with no mate at all. This switch only chooses "copy one parent" or "mix two gene lists." It leaves out bodies, mating, and the cost of finding a partner.',
    'topic.reproduction.misconception':
      'A parent does not become a better creature by having children. Any change in how the crowd behaves shows up across generations, in which gene lists are common in the population. One individual does not decide to adapt. The child is a new individual, not a parent who upgraded itself.',

    'topic.selectionPressure.realBiology':
      'Real pressures — predators, climate, scarce food, disease — act all the time, and they change. There is no animal that is best at everything. Here, a single challenge is the whole pressure, and it is applied as a yes-or-no at the end of a fixed number of steps. Walls you add are model obstacles with the same idea: they change which paths still work. They are not a real habitat.',
    'topic.selectionPressure.misconception':
      'A brain that does well in a corner is not a higher step on a ladder of progress. Switch the rule and that same brain can do badly. Suited to this rule is not the same as more advanced, and there is no finish line the population is climbing toward.',

    'topic.geneticDrift.realBiology':
      'Drift is real. In a small population, chance — who is unlucky, who happens not to reproduce — changes how common genes are, even when those genes do not help or hurt. Nature has no separate drift switch. It is what is left after random sampling. You see it most clearly here when the population is small. A random kill option, if you turn it on, adds more chance on top.',
    'topic.geneticDrift.misconception':
      'A color that takes over the screen does not prove it was the best, and it does not create a fixed type or a new species. In a small crowd, luck can spread a gene. Similar colors mean similar gene lists are common right now. That mix can still change later. Creatures are not locked into permanent kinds.',

    'topic.neuroevolution.realBiology':
      'Many animals learn during their lives, and their brains grow and change with experience. Neuroevolution is a research method: design a network by selection, mutation, and mixing, instead of training it the way most modern AI is trained. It is not a description of how a mouse learns a maze. These creatures do not practice and get wiser inside one life. Only the inherited wiring changes, and only across generations.',
    'topic.neuroevolution.misconception':
      'If you pin a neuron, that creature\'s behavior can change until it dies. Its children do not inherit the pin. Brain activity during a life does not rewrite the genes. The same is true of bumping a wall: the experience stays in that life. What gets copied is the gene list, not the lesson.',

    'topic.stigmergy.realBiology':
      'Ant trails are a real case of stigmergy: a chemical left in the world changes what later ants do, and then it fades. Real trails use many chemicals, real bodies, and food. Here, pheromone is one number on a grid cell that fades on a timer. A sensor reads that number. The creatures are not smelling in the biological sense, and they are not sending each other a message.',
    'topic.stigmergy.misconception':
      'A trail is not a plan, and the creatures are not trying to cooperate. A mark left behind can change what a later creature does. That is the environment carrying a trace. Nobody agreed on a goal.',

    'topic.kinSelection.realBiology':
      'Kin selection is a real idea in biology: a gene that leads an animal to help relatives can spread, because relatives may carry copies of that same gene. Real kinship is shared ancestry, not a painted zone on the ground. Alarm calls and workers that do not reproduce are studied cases, not a score. This challenge simply refuses parenthood to anyone standing in the sacrifice zone. That is a rough sketch, not the living pattern.',
    'topic.kinSelection.misconception':
      'A creature in the sacrifice zone is not choosing to be kind, and it is not failing a test of character. It does not want anything. Whether helpful behavior spreads is a question about which gene lists are still copied in the population, over generations — not about one individual deciding to sacrifice.',

    'topic.adaptation.realBiology':
      'In nature, adaptation is a population becoming a better fit to local conditions over many generations — for example thicker fur where it stays cold. Temperature here only speeds up or slows down a step. Creatures have no body heat, no fur, and no metabolism. Cold and hot are movement modifiers so you can see an environment that is not the same everywhere. They are not a climate.',
    'topic.adaptation.misconception':
      'One creature does not adapt by walking into the cold and getting used to it. If the crowd later moves differently on the cold side, that is because different gene lists left more offspring across generations. Adaptation is a population story. It is not an individual deciding to change.',

    'topic.bottleneck.realBiology':
      'A bottleneck in nature is a sharp drop in numbers, from a disaster, a disease, or a new danger. Survivors are often lucky rather than a chosen elite, and the gene pool can stay narrow long after the numbers recover. Nature does not delete the world and roll new random DNA when the count hits zero. A real extinction is the end of that lineage. The restart you see here is a rule of this program so there is still something to watch when nobody is left.',
    'topic.bottleneck.misconception':
      'The fresh creatures after a restart are not the next step up a ladder, and they are not a more advanced kind. They are a new random draw. Dying out did not promote anyone. The model keeps going because the program says so, not because nature replaces an extinct population with a better one.',

    'learn.realBiologyLabel': 'Real biology vs. this model',
    'learn.misconceptionLabel': 'Common misconception',
    'learn.sourcesLabel': 'Sources',
    'learn.sourcesNote': 'The words in this panel were written for this app. The links are for checking the ideas. Nothing here is copied from those pages.',
    'learn.sourceNewTab': 'opens in a new tab',
    'learn.source.kattmann': 'Kattmann: didactic reconstruction',
    'learn.source.evoprime': 'IPN project EvoPrime',
    'learn.source.spektrum': 'Spektrum encyclopedia: Evolution',
    'learn.source.campbell': 'Campbell Biology, 12th updated German edition (Pearson 2025)',
    'learn.source.storch': 'Storch, Welsch, and Wink: Evolutionary Biology, 3rd ed. (Springer 2013)',
    'learn.source.serlo': 'Serlo: evolutionary biology',

    'hint.regionLabel': "What's happening?",
    'hint.openTopic': 'Read about {topic}',
    'hint.dismiss': 'Dismiss',
    'hint.mute': 'Pause hints',
    'hint.unmute': 'Show hints again',
    'hint.toggleOn': 'Hints on',
    'hint.toggleOff': 'Hints off',
    'hint.generationSelection':
      'A generation just ended: {survivors} of {population} creatures ({pct}%) met the survival rule and became parents. Nobody picked a winner — the rule only counted who qualified.',
    'hint.bottleneck':
      'Far fewer creatures made it this time: {survivors} of {population} ({pct}%). A drop that sharp is a population bottleneck — most gene variants disappeared with the ones who left no offspring.',
    'hint.extinctionRestart':
      'Nobody met the survival rule, so this world started over with brand-new random genomes. That restart is a rule of the program, not what nature does when a count hits zero.',
    'hint.ruleChallenge':
      'You changed the survival rule. What counted as good enough a moment ago may not count now — watch who still gets to have offspring.',
    'hint.ruleMutation':
      'You changed how often a gene is copied with a random mistake. That only affects children born from now on, not the creatures already on screen.',
    'hint.ruleReproduction':
      'You switched how children are made: a copy of one parent, or a mix of two. Creatures already alive keep the genes they have.',
    'hint.ruleTerrain':
      'You changed the temperature of the ground. Cold slows a step and heat speeds it up — a stand-in for an easier or harder place, not a real climate.',
    'hint.ruleBarrier':
      'You changed the walls. They block movement, so the path that still satisfies the survival rule just changed. The walls are a model obstacle, not a habitat.',
    'hint.geneticConvergence':
      'Many creatures now share almost the same color, so their genes have become very similar. That happened across generations in the population, not because each one decided to match the others.',

    'experiments.title': 'What if…?',
    'experiments.intro':
      'Optional ideas. Open one, skip them, or keep playing. Each card stands on its own. On the controls, the word challenge means the survival rule of this world.',
    'experiments.trySetup': 'Try this setup',
    'experiments.predict': 'Predict',
    'experiments.observe': 'Observe',
    'experiments.explain': 'Explain',
    'experiments.showExplanation': 'Show explanation',
    'experiments.hideExplanation': 'Hide explanation',
    'experiments.notScored': 'These guesses are only for you.',
    'experiments.controlLabel': 'Control',
    'experiments.related': 'Read more',
    'experiments.guesses': 'Quick guesses',
    'glossary.openTopic': 'Read about {topic}: {term}',

    'experiment.mutationRate.question': 'What happens if you crank up the mutation rate?',
    'experiment.mutationRate.setup':
      'The control is Point mutation rate. This button sets it near 2%. The new rate is used when children are made, at the end of the generation. You can move the slider again whenever you want.',
    'experiment.mutationRate.control': 'Point mutation rate',
    'experiment.mutationRate.predict1': 'Will the creatures look more different from each other?',
    'experiment.mutationRate.predict2': 'Will useful brains stay intact, or fall apart?',
    'experiment.mutationRate.chip1': 'More different colors',
    'experiment.mutationRate.chip2': 'Fewer survivors',
    'experiment.mutationRate.chip3': 'Almost no change',
    'experiment.mutationRate.observe':
      'Watch the colors and the survivors-per-generation curve. Color comes from the genes, so a wild mix of colors means the inherited code is scattering. Let the run play through the end of a generation.',
    'experiment.mutationRate.explain':
      'A higher mutation rate puts more random changes into each child. The crowd often looks more mixed, and you may see more colors. The same randomness also breaks wires in the tiny brains, so fewer creatures reach the safe zone and the survivor curve can fall. In living things, a mutation is a copying accident too, and most changes do nothing useful. Here the rate is a knob you set. Real creatures do not have that knob.',

    'experiment.survivalRule.question': 'What happens when you switch the survival rule from Right half to a Corner?',
    'experiment.survivalRule.setup':
      'The control is labeled Selection challenge. That name means the survival rule, the pass-or-fail check at the end of a generation. This button sets the rule to Any corner. If you want a clear before-and-after, set Right half yourself first, then press the button. You can change the rule again right away.',
    'experiment.survivalRule.control': 'Selection challenge',
    'experiment.survivalRule.predict1': 'Will the same creatures still pass?',
    'experiment.survivalRule.predict2': 'Will the crowd need a different way of moving?',
    'experiment.survivalRule.chip1': 'Only corner-finders pass',
    'experiment.survivalRule.chip2': 'Everyone still passes',
    'experiment.survivalRule.chip3': 'The curve stays flat',
    'experiment.survivalRule.observe':
      'Watch where creatures gather and whether the survivor count drops right after the generation ends. Turn on the preview if you want to see who would pass the current rule.',
    'experiment.survivalRule.explain':
      'The survival rule is the selection pressure of this world. Right half lets anyone on the right side have children. A corner is a smaller spot, so fewer ways of moving still work. A crowd that was doing well can suddenly struggle. Over later generations, ways of moving that reach the corner can become more common. That is adaptation in this model: a change in the population, not a creature trying to improve. The rule is a choice in the program, not a law of nature.',

    'experiment.reproductionSeed.question': 'What changes between sexual and asexual reproduction from the exact same starting seed?',
    'experiment.reproductionSeed.setup':
      'The control is Sexual reproduction (two parents). A fair comparison needs the same luck at the start. This button turns on a fixed random start with seed {seed} and restarts the world. Note whether two parents are on, watch a few generations, then flip that checkbox and press the button again. Only that switch should differ. You can turn the fixed start off again afterward.',
    'experiment.reproductionSeed.control': 'Sexual reproduction',
    'experiment.reproductionSeed.predict1': 'Will one parent keep the crowd steadier for longer?',
    'experiment.reproductionSeed.predict2': 'Will mixing two parents make new color mixes faster?',
    'experiment.reproductionSeed.chip1': 'Mixing changes colors faster',
    'experiment.reproductionSeed.chip2': 'One parent stays steadier',
    'experiment.reproductionSeed.chip3': 'The seed makes both runs identical forever',
    'experiment.reproductionSeed.observe':
      'Watch colors and the survivor curve over the first generations. Restart from the same seed after you flip the reproduction checkbox, so the runs share a starting point.',
    'experiment.reproductionSeed.explain':
      'With one parent, a child is a copy plus mutation. With two parents, the child is a mix of both gene lists, so differences that already exist get reshuffled before any new mutation. The fixed seed starts the random numbers in the same place, which makes the comparison fair: same world, same luck, one switch. Real sexual reproduction also involves bodies, mates, and chromosomes. This switch does not.',

    'experiment.terrainTemperature.question': 'What happens when the ground turns cold or hot?',
    'experiment.terrainTemperature.setup':
      'The control is Terrain. This button picks the temperature gradient: cold on one side, hot on the other. The ground changes when the next generation starts, the same way the Terrain menu does. You can pick another terrain right after.',
    'experiment.terrainTemperature.control': 'Terrain',
    'experiment.terrainTemperature.predict1': 'Will creatures move more slowly on the cold ground?',
    'experiment.terrainTemperature.predict2': 'Will a way of moving that works on the hot side still work on the cold side?',
    'experiment.terrainTemperature.chip1': 'Cold ground slows them',
    'experiment.terrainTemperature.chip2': 'Hot ground speeds them',
    'experiment.terrainTemperature.chip3': 'Temperature does nothing',
    'experiment.terrainTemperature.observe':
      'Blue ground is cold and amber ground is hot. Watch how fast creatures cross each side, and whether a later generation spends more time where moving is easier.',
    'experiment.terrainTemperature.explain':
      'In this model, temperature only changes movement speed. Cold slows a step and hot speeds it up. Nobody freezes or burns. It is a stand-in so the world is not the same everywhere. If later generations move differently on the two sides, that is adaptation of the population: some inherited ways of moving left more offspring. Real heat and cold affect bodies in many ways, not as a simple speed change.',

    'experiment.barriers.question': 'What happens when you add walls blocking the path to the safe zone?',
    'experiment.barriers.setup':
      'The control is Barriers. This button adds a fixed vertical bar. The wall appears when the next generation starts. The safe zone is still whatever survival rule you picked. You can remove the wall again with the same menu.',
    'experiment.barriers.control': 'Barriers',
    'experiment.barriers.predict1': 'Will fewer creatures reach the safe zone at first?',
    'experiment.barriers.predict2': 'Can a path around the wall become common later?',
    'experiment.barriers.chip1': 'Fewer survivors at first',
    'experiment.barriers.chip2': 'The wall ends the run',
    'experiment.barriers.chip3': 'They find a way around',
    'experiment.barriers.observe':
      'Watch creatures meet the gray wall, and watch the survivor curve. If the curve hits zero, this program starts a fresh population.',
    'experiment.barriers.explain':
      'A wall does not change the survival rule. It changes who can reach the place that rule rewards. Creatures that happen to move around the wall have children. The others do not. That is natural selection on a harder path. If nobody gets through, the survivor curve hits zero and the program starts over. That restart is an extreme bottleneck, and it is a rule of this program, not what nature does. Touching the wall does not rewrite the genes.',
  },

  de: {
    'app.title': 'Evolutionssimulator',
    'app.tagline':
      'Interaktive Sandbox für natürliche Selektion — ein Webport von biosim4. Passe die Welt an und beobachte Generationen live bei der Evolution.',
    'app.runComplete': 'Lauf abgeschlossen — Generation {gen} erreicht.',
    'app.run50More': '50 weitere',
    'app.removeLimit': 'Limit entfernen',

    'header.themeLight': 'Hell',
    'header.themeDark': 'Dunkel',
    'header.themeSystem': 'System',
    'header.language': 'Sprache',

    'layout.transport': 'Simulationssteuerung',
    'layout.speed': 'Tempo',
    'layout.panes': 'Bereiche',
    'layout.pane.world': 'Welt',
    'layout.pane.controls': 'Regler',
    'layout.pane.stats': 'Werte',
    'layout.pane.journal': 'Journal',
    'layout.pane.experiments': 'Was wäre…?',
    'layout.closePane': 'Bereich schließen',

    'controls.title': 'Steuerung',
    'controls.pause': 'Pause',
    'controls.play': 'Start',
    'controls.step': 'Schritt',
    'controls.restartRun': 'Lauf neu starten',
    'controls.simSpeed': 'Simulationsgeschwindigkeit',
    'controls.simSpeedSingular': '{n} Schritt/Bild',
    'controls.simSpeedPlural': '{n} Schritte/Bild',
    'controls.maxGenerations': 'Max. Generationen (0 = unbegrenzt)',

    'controls.computeBackend': 'Recheneinheit',
    'controls.cpu': 'CPU',
    'controls.gpu': 'GPU',
    'controls.gpuChecking': '(prüfe…)',
    'controls.gpuUnavailable': '(nicht verfügbar)',
    'controls.gpuTitleUnavailable': 'WebGPU ist in diesem Browser nicht verfügbar',
    'controls.gpuTitleAvailable': 'Bündelt die Auswertung des neuronalen Netzes der gesamten Population auf der GPU',
    'controls.gpuHint':
      'Die GPU bündelt die Auswertung des neuronalen Netzes jeder Kreatur in einen einzigen Compute-Dispatch pro Schritt. Das lohnt sich vor allem bei großen Populationen; bei kleinen ist die CPU meist schneller.',

    'controls.selectionChallenge': 'Selektionsherausforderung',
    'controls.challengeHint':
      'Bestimmt, welche Kreaturen am Ende jeder Generation überleben und sich fortpflanzen. Wird erst in der nächsten Generation wirksam.',
    'controls.survivorPreview': 'Vorschau: Wer würde jetzt überleben',

    'controls.barriers': 'Barrieren',

    'controls.terrain': 'Terrain',
    'controls.terrainHint':
      'Kaltes Terrain (blau) verlangsamt die Bewegung, heißes Terrain (bernstein) beschleunigt sie — ein Ersatz für Schnee/Schlamm/Höhenlage. Blockiert nie vollständig wie Barrieren. Kreaturen können ihre aktuelle Terraintemperatur wahrnehmen.',

    'controls.genetics': 'Genetik',
    'controls.mutationRate': 'Punktmutationsrate',
    'controls.sexualReproduction': 'Sexuelle Fortpflanzung (zwei Elternteile)',
    'controls.biasByFitness': 'Elternwahl nach Fitness gewichten',
    'controls.allowKilling': 'Töten von Nachbarn erlauben',
    'controls.killTrueRng': 'Tötungsentscheidungen nutzen echten Zufall (drand/Cloudflare)',
    'controls.killTrueRngHint':
      'Jeder Tötungswurf stammt aus einem Strom, der zu Beginn jeder Generation mit einem echten drand-Beacon-Abruf neu geseedet wird (fällt bei fehlgeschlagenem Abruf auf den vorherigen Seed zurück).',

    'controls.sensing': 'Sinne',
    'controls.popSensorRadius': 'Radius Populationssensor',
    'controls.pheromoneSensorRadius': 'Radius Pheromonsensor',
    'controls.showPheromones': 'Pheromon-Overlay anzeigen',

    'controls.export': 'Export',
    'controls.pngSnapshot': 'PNG-Schnappschuss',
    'controls.configJson': 'Konfiguration (JSON)',
    'controls.statsCsv': 'Statistik (CSV)',
    'controls.stopRecording': '⏹ Aufnahme stoppen',
    'controls.recordVideo': '⏺ Video aufnehmen (WebM)',

    'controls.worldPopulation': 'Welt & Population (erfordert Neustart)',
    'controls.worldWidth': 'Weltbreite',
    'controls.worldHeight': 'Welthöhe',
    'controls.population': 'Population',
    'controls.initialGenomeLength': 'Anfängliche Genomlänge',
    'controls.maxGenomeLength': 'Maximale Genomlänge',
    'controls.maxNeurons': 'Max. interne Neuronen',
    'controls.deterministicRng': 'Deterministischer (geseedeter) Zufall',
    'controls.rngSeed': 'Zufalls-Seed',
    'controls.fetchTrueSeed': '🎲 Echter Zufalls-Seed (drand/Cloudflare)',
    'controls.fetchingSeed': 'Lädt…',
    'controls.fetchSeedError': 'Der Zufalls-Beacon war nicht erreichbar — Verbindung prüfen und erneut versuchen.',
    'controls.applyRestart': 'Übernehmen & neu starten',

    'journal.summary': 'Beobachtungsjournal (freiwillig)',
    'journal.intro': 'Ein privates Heft auf diesem Rechner. Nichts davon wird irgendwohin geschickt. Lass es zugeklappt, wenn du keins führen willst.',
    'journal.changed': 'Ich habe geändert …',
    'journal.changedPlaceholder': 'Zum Beispiel: Ich habe die Mutationsrate höher gestellt.',
    'journal.expect': 'Ich erwarte …',
    'journal.expectPlaceholder': 'Zum Beispiel: Ich erwarte mehr Vielfalt und weniger Kreaturen, die gut zurechtkommen.',
    'journal.saw': 'Ich habe gesehen …',
    'journal.sawPlaceholder': 'Zum Beispiel: Die Kurve der Überlebenden schwankte und fiel dann.',
    'journal.explain': 'Das erkläre ich so …',
    'journal.explainPlaceholder': 'Zum Beispiel: Eine hohe Mutation macht Gehirne, die schon funktioniert haben, immer wieder kaputt.',
    'journal.keepWorld': 'Eine Kopie dieser Welt mit der Notiz aufheben (nur in diesem Browser)',
    'journal.save': 'Notiz speichern',
    'journal.edit': 'Bearbeiten',
    'journal.update': 'Notiz aktualisieren',
    'journal.cancel': 'Abbrechen',
    'journal.editing': 'Du bearbeitest die Notiz vom {when}.',
    'journal.exportJson': 'JSON exportieren',
    'journal.exportMarkdown': 'Markdown exportieren',
    'journal.importJson': 'JSON importieren',
    'journal.importFile': 'Eine Journal-Datei auswählen',
    'journal.empty': 'Noch keine Notizen. Wenn du eine willst, schreib sie oben. Zugeklappt lassen ist auch in Ordnung.',
    'journal.delete': 'Löschen',
    'journal.confirmDelete': 'Diese Notiz löschen?',
    'journal.keep': 'Behalten',
    'journal.useSettings': 'Mit diesen Einstellungen neu beginnen',
    'journal.useSettingsHint': 'Startet einen neuen Lauf mit denselben Reglern und, wenn die Notiz einen hat, demselben Startwert. Die alten Kreaturen kommen nicht zurück.',
    'journal.notRepeatable': 'Diese Notiz stammt aus einem Lauf, der sich nicht wiederholen lässt. Neu beginnen benutzt dieselben Regler, aber eine neue Mischung.',
    'journal.loadWorld': 'Gespeicherte Welt laden',
    'journal.removeWorld': 'Gespeicherte Welt entfernen',
    'journal.contextGeneration': 'Generation {generation}, Schritt {step}.',
    'journal.contextRule': 'Überlebensregel: {rule}.',
    'journal.contextMutation': 'Mutationsrate: {rate}.',
    'journal.contextSexual': 'Fortpflanzung: zwei Elternteile.',
    'journal.contextAsexual': 'Fortpflanzung: ein Elternteil.',
    'journal.contextSeed': 'Wiederholbarer Startwert: {seed}.',
    'journal.contextNotSeeded': 'Kein wiederholbarer Lauf.',
    'journal.survivorLast': 'Letzte Generation: {count} von {population} haben überlebt ({percent} %).',
    'journal.survivorAlive': 'Gerade jetzt: {count} von {population} leben ({percent} %).',
    'journal.saved': 'Notiz ist in diesem Browser gespeichert.',
    'journal.imported': '{count} Notizen importiert.',
    'journal.importedPartial': '{count} Notizen importiert. Für eine mitgeschickte Welt war in diesem Browser kein Platz, deshalb blieben nur die Worte.',
    'journal.attachmentSkipped': 'Die Notiz ist gespeichert, aber in diesem Browser war kein Platz mehr für eine Kopie der Welt. Die Welt kannst du trotzdem als Datei herunterladen.',
    'journal.storageUnavailable': 'Dieser Browser behält lokale Notizen nicht. Du kannst vorher eine Datei exportieren.',
    'journal.storageCorrupt': 'Die in diesem Browser gespeicherten Notizen waren nicht lesbar. Importiere eine Sicherung, falls du eine hast. Eine neue Notiz ersetzt die unlesbare Kopie.',
    'journal.worldMissing': 'Diese Notiz verweist auf eine gespeicherte Welt, aber die Kopie ist in diesem Browser nicht mehr da.',
    'journal.markdownTitle': 'Beobachtungsjournal',
    'journal.error.notJson': 'Diese Datei ist als Journal nicht lesbar. Deine Notizen wurden nicht verändert.',
    'journal.error.notObject': 'Diese Datei ist kein Journal. Deine Notizen wurden nicht verändert.',
    'journal.error.badSchema': 'Diese Datei ist kein Beobachtungsjournal aus dieser App. Deine Notizen wurden nicht verändert.',
    'journal.error.unsupportedVersion': 'Dieses Journal stammt aus einer neueren Version der App und lässt sich hier nicht öffnen. Deine Notizen wurden nicht verändert.',
    'journal.error.badEntries': 'Die Notizen in diesem Journal fehlen oder sind beschädigt. Deine Notizen wurden nicht verändert.',
    'journal.error.badAttachment': 'Eine Welt, die in dieser Datei an einer Notiz hängt, ist beschädigt. Deine Notizen wurden nicht verändert.',

    'run.title': 'Lauf speichern und laden',
    'run.hint': 'Die Datei bleibt auf deinem Rechner. Sie enthält die Einstellungen, die Kreaturen und die Stelle, an der der Lauf stand. Nichts wird hochgeladen.',
    'run.saveFile': 'Lauf speichern (JSON)',
    'run.loadFile': 'Lauf laden (JSON)',
    'run.loadFileInput': 'Eine gespeicherte Lauf-Datei auswählen',
    'run.slots': 'Schnelle Plätze in diesem Browser',
    'run.saveSlot': 'Platz {n} speichern',
    'run.loadSlot': 'Platz {n} laden',
    'run.slotEmpty': 'Platz {n} ist leer',
    'run.slotMeta': 'Platz {n}: Generation {generation}, {when}',
    'run.savedFile': 'Lauf als Datei gespeichert.',
    'run.savedSlot': 'In Platz {n} in diesem Browser gespeichert.',
    'run.loaded': 'Lauf geladen, bei Generation {generation}.',
    'run.slotMissing': 'Dieser Platz ist leer.',
    'run.quota': 'In diesem Browser ist kein Platz mehr für einen weiteren gespeicherten Lauf. Lade stattdessen eine Datei herunter.',
    'run.storageUnavailable': 'Dieser Browser kann keinen Lauf behalten. Lade stattdessen eine Datei herunter.',
    'run.gpuFallback': 'Diese Sicherung wollte die Grafikkarte. Dieser Browser hat keine, also laufen dieselben Kreaturen auf dem Prozessor weiter.',
    'run.error.notJson': 'Diese Datei ist nicht als JSON lesbar. Die laufende Welt wurde nicht verändert.',
    'run.error.notObject': 'Diese Datei ist kein gespeicherter Lauf. Die laufende Welt wurde nicht verändert.',
    'run.error.badSchema': 'Diese Datei ist kein Lauf aus dieser App. Die laufende Welt wurde nicht verändert.',
    'run.error.unsupportedVersion': 'Diese Sicherung stammt aus einer neueren Version der App und lässt sich hier nicht öffnen. Die laufende Welt wurde nicht verändert.',
    'run.error.badParams': 'Die Einstellungen in dieser Sicherung fehlen oder liegen außerhalb des erlaubten Bereichs. Die laufende Welt wurde nicht verändert.',
    'run.error.badClock': 'Die Generationsuhr in dieser Sicherung ergibt keinen Sinn. Die laufende Welt wurde nicht verändert.',
    'run.error.badRng': 'Der Zufallszustand in dieser Sicherung ist beschädigt. Die laufende Welt wurde nicht verändert.',
    'run.error.badLayout': 'Wände, Boden oder Duftspuren in dieser Sicherung sind beschädigt. Die laufende Welt wurde nicht verändert.',
    'run.error.badIndividuals': 'Die Kreaturen in dieser Sicherung fehlen oder passen nicht in die Welt. Die laufende Welt wurde nicht verändert.',
    'run.error.badLineage': 'Die Verwandtschaftsdaten in dieser Sicherung sind beschädigt. Die laufende Welt wurde nicht verändert.',
    'run.error.unexpected': 'Das Laden ist auf halbem Weg stehen geblieben. Pause, wechsle auf den Prozessor und versuche die Datei noch einmal.',

    'stats.title': 'Statistik',
    'stats.generation': 'Generation',
    'stats.step': 'Schritt',
    'stats.alive': 'Lebendig',
    'stats.lastGenSurvivors': 'Überlebende letzte Gen.',
    'stats.survivorsPerGeneration': 'Überlebende pro Generation',

    'inspector.creature': 'Kreatur #{uid}',
    'inspector.noLongerTracked': 'Nicht mehr verfolgbar (die Generation ist beendet).',
    'inspector.following': '📍 Folgt',
    'inspector.follow': '📍 Folgen',
    'inspector.status': 'Status',
    'inspector.alive': 'Lebendig',
    'inspector.dead': 'Tot',
    'inspector.generation': 'Generation',
    'inspector.age': 'Alter',
    'inspector.ageSteps': '{n} Schritte',
    'inspector.location': 'Position',
    'inspector.birthLocation': 'Geburtsort',
    'inspector.migrationDistance': 'Wanderstrecke',
    'inspector.genomeLength': 'Genomlänge',
    'inspector.genomeLengthGenes': '{n} Gene',
    'inspector.neuronsConnections': 'Neuronen / Verbindungen',
    'inspector.responsiveness': 'Reaktionsfähigkeit',
    'inspector.lineage': 'Abstammung',
    'inspector.originalGeneration': 'Ursprüngliche Generation — keine Eltern.',
    'inspector.parentsGone': 'Eltern nicht mehr im Abstammungsprotokoll.',
    'inspector.genLabel': 'Gen. {gen} · #{uid}',
    'inspector.view': 'ansehen',
    'inspector.directParents': 'Direkte Eltern: #{p1}',
    'inspector.directParentsSecond': ', #{p2}',
    'inspector.asexual': ' (asexuell)',
    'inspector.brain': 'Gehirn',
    'inspector.exportSvg': 'SVG exportieren',
    'inspector.neuronEditHintCpu':
      'Klicke auf ein Neuron, um es auf einen festen Wert zu fixieren — es reagiert dann für den Rest des Lebens dieser Kreatur nicht mehr auf seine Eingaben.',
    'inspector.neuronEditHintGpu':
      'Das Diagramm zeigt den aktuellen Wert jedes Neurons. Fixieren in diesem Fenster geht nur über die CPU; ein dort gesetztes Fixieren gilt auch nach dem Wechsel auf die GPU weiter.',
    'inspector.neuronLabel': 'Neuron #{n}',
    'inspector.pinned': 'Fixiert',
    'inspector.driven': 'Angetrieben',
    'inspector.undriven': 'Unangetrieben (Bias)',
    'inspector.pinThisNeuron': 'Dieses Neuron fixieren',
    'inspector.fixedOutputValue': 'Fester Ausgabewert',

    'learn.button': '📖 Lernen',
    'learn.close': 'Schließen',
    'learn.title': 'Evolutionäre Konzepte',
    'learn.subtitle': 'Was in dieser Simulation tatsächlich passiert, erklärt.',
    'learn.inSimLabel': 'In diesem Simulator',

    'challengeOption.0': 'Kreis (Westquadrant)',
    'challengeOption.1': 'Rechte Hälfte',
    'challengeOption.2': 'Rechtes Viertel',
    'challengeOption.3': 'Nachbarnanzahl (Kette)',
    'challengeOption.4': 'Zentrum, gewichtet',
    'challengeOption.40': 'Zentrum, ungewichtet',
    'challengeOption.5': 'Beliebige Ecke',
    'challengeOption.6': 'Beliebige Ecke, gewichtet',
    'challengeOption.7': 'Wanderdistanz',
    'challengeOption.8': 'Zentrum, spärlich',
    'challengeOption.9': 'Linkes Achtel',
    'challengeOption.10': 'Radioaktive Wände',
    'challengeOption.11': 'An einer beliebigen Wand',
    'challengeOption.12': 'Wand jemals berührt',
    'challengeOption.13': 'Ost-West-Achtel',
    'challengeOption.14': 'In Barrierennähe',
    'challengeOption.15': 'Paare',
    'challengeOption.16': 'Barrieren der Reihe nach besuchen',
    'challengeOption.17': 'Altruismus (Opferzone)',

    'barrierOption.0': 'Keine',
    'barrierOption.1': 'Vertikaler Balken (fest)',
    'barrierOption.2': 'Vertikaler Balken (zufällig)',
    'barrierOption.3': 'Fünf versetzte Blöcke',
    'barrierOption.4': 'Horizontaler Balken',
    'barrierOption.5': 'Schwimmende Insel (bewegt sich jede Gen.)',
    'barrierOption.6': 'Abfolge von Flecken',

    'terrainOption.0': 'Keines',
    'terrainOption.1': 'Temperaturverlauf (kalt→heiß)',
    'terrainOption.2': 'Kalte Zone (Zentrum, langsam)',
    'terrainOption.3': 'Heiße Zone (Zentrum, schnell)',
    'terrainOption.4': 'Abwechselnde Kalt/Heiß-Streifen',
    'terrainOption.5': 'Zufällige heiß/kalt-Flecken',

    'topic.naturalSelection.title': 'Natürliche Selektion',
    'topic.naturalSelection.tagline': 'Überleben und Fortpflanzung sind nicht zufällig — sie werden erarbeitet.',
    'topic.naturalSelection.body':
      'Natürliche Selektion bedeutet schlicht: Individuen, deren Merkmale ihnen helfen, in ihrer Umgebung zu überleben und sich fortzupflanzen, hinterlassen tendenziell mehr Nachkommen als Individuen, bei denen das nicht der Fall ist. Über viele Generationen hinweg werden hilfreiche Merkmale häufiger und schädliche seltener — nicht weil sie jemand auswählt, sondern weil sich die Mathematik ungleicher Fortpflanzung aufsummiert. Es steckt keine Voraussicht oder Absicht dahinter; es ist eine rein statistische Folge von Variation, Vererbung und unterschiedlichem Überleben.',
    'topic.naturalSelection.inSim':
      "Die gewählte Selektionsherausforderung (z. B. „Beliebige Ecke, gewichtet“) ist hier die gesamte Umwelt — sie entscheidet allein darüber, wer am Ende jeder Generation Elternteil wird. Ändere sie und beobachte, welches Verhalten plötzlich erfolgreich wird.",

    'topic.genotypePhenotype.title': 'Genotyp & Phänotyp',
    'topic.genotypePhenotype.tagline': 'Der Bauplan ist nicht das Gebäude.',
    'topic.genotypePhenotype.body':
      'Der Genotyp eines Organismus ist sein genetischer Code; der Phänotyp ist der tatsächlich beobachtbare Organismus, den dieser Code hervorbringt — sein Körper, sein Verhalten. Derselbe Genotyp kann je nach Ausprägung der Gene während der Entwicklung sehr unterschiedliche Phänotypen erzeugen. Evolution wirkt auf Phänotypen (überlebt diese Kreatur?), aber weitergegeben wird nur der Genotyp.',
    'topic.genotypePhenotype.inSim':
      'Das Genom einer Kreatur — eine flache Liste von Genen — ist ihr Genotyp. Jedes Gen verdrahtet eine Verbindung in einem winzigen neuronalen Netz; dieses Netz ist, einmal aufgebaut, das „Gehirn“ der Kreatur — ihr Phänotyp. Klicke auf eine Kreatur und öffne ihr Gehirn-Panel, um ihren Phänotyp sichtbar zu machen.',

    'topic.mutation.title': 'Mutation',
    'topic.mutation.tagline': 'Woher neue Variation kommt.',
    'topic.mutation.body':
      'Mutation ist eine zufällige Veränderung des Erbguts — ein Kopierfehler bei der Fortpflanzung. Die meisten Mutationen bewirken nichts oder sind leicht schädlich, aber gelegentlich verbessert eine die Anpassung eines Organismus an seine Umwelt. Mutation ist der einzige Prozess, der wirklich neue genetische Variation erzeugt; jeder andere evolutionäre Mechanismus mischt oder filtert nur das, was Mutation bereits hervorgebracht hat.',
    'topic.mutation.inSim':
      'Der Regler „Punktmutationsrate“ bestimmt, wie oft beim Erzeugen eines Kind-Genoms zufällig ein Bit in einem Gen kippt. Bei 0 % hat die Evolution nichts Neues, mit dem sie arbeiten kann — Populationen können nur ihre Startvariation neu kombinieren. Zu hoch eingestellt, werden nützliche Anpassungen zerstört, bevor sie sich verbreiten können.',

    'topic.reproduction.title': 'Sexuelle vs. asexuelle Fortpflanzung',
    'topic.reproduction.tagline': 'Die Kopie eines Elternteils oder der Remix von zweien.',
    'topic.reproduction.body':
      'Asexuelle Fortpflanzung kopiert die Gene eines Elternteils direkt (plus Mutation). Sexuelle Fortpflanzung kombiniert Gene von zwei Elternteilen und erzeugt so jede Generation neue Kombinationen bereits vorhandener Variation — eine wichtige Vielfaltsquelle, die nicht auf neue Mutationen warten muss. Der Preis: Sie zerlegt auch Genkombinationen, die gut zusammengewirkt haben.',
    'topic.reproduction.inSim':
      'Mit „Sexuelle Fortpflanzung“ schaltest du zwischen beiden um. Ist sie aktiv, wird jedes Kind-Genom aus zwei Elternteilen zusammengesetzt (mit Gewichtung zugunsten fitterer Eltern, wenn „Elternwahl nach Fitness gewichten“ ebenfalls aktiv ist); ist sie aus, ist jedes Kind eine mutierte Kopie eines einzelnen Elternteils.',

    'topic.selectionPressure.title': 'Selektionsdruck',
    'topic.selectionPressure.tagline': 'Was als „gut genug“ gilt, verändert sich ständig.',
    'topic.selectionPressure.body':
      'Selektionsdruck ist jeder Umweltfaktor, der manche Merkmale wahrscheinlicher überleben und sich fortpflanzen lässt als andere — Fressfeinde, Klima, Nahrungsknappheit, Konkurrenz. Ein Merkmal, das unter einem Druck ein Vorteil ist, kann unter einem anderen zur Belastung werden; es gibt keinen universell „besten“ Organismus, nur solche, die gut zu ihrem aktuellen Druck passen.',
    'topic.selectionPressure.inSim':
      'Jede Selektionsherausforderung ist ein anderer Selektionsdruck. „Radioaktive Wände“ belohnt Nähe zum Zentrum; „Wanderdistanz“ belohnt ständige Bewegung. Wechsle die Herausforderung mitten im Lauf und beobachte, wie eine gut angepasste Population plötzlich zu kämpfen hat.',

    'topic.geneticDrift.title': 'Gendrift',
    'topic.geneticDrift.tagline': 'Manchmal hat man einfach Pech.',
    'topic.geneticDrift.body':
      'Nicht jeder Tod hat mit Fitness zu tun. Gendrift ist die rein zufällige Schwankung von Genhäufigkeiten von Generation zu Generation — ein perfekt angepasstes Individuum kann trotzdem durch einen Unfall sterben, ein mittelmäßiges kann Glück haben. Der Effekt der Drift ist in kleinen Populationen am stärksten, wo wenige zufällige Tode den gesamten Genpool spürbar verschieben können; in großen Populationen gleicht er sich meist aus.',
    'topic.geneticDrift.inSim':
      'Verkleinere den Regler „Population“ stark und beobachte, wie die Überlebendenzahl selbst bei gleicher Herausforderung von Generation zu Generation stark schwankt — das ist Drift, die die Selektion überlagert. Mit Tausenden Individuen erzeugt dieselbe Herausforderung deutlich glattere, vorhersehbarere Verläufe.',

    'topic.neuroevolution.title': 'Neuroevolution',
    'topic.neuroevolution.tagline': 'Gehirne, die sich entwickeln, statt zu lernen.',
    'topic.neuroevolution.body':
      'Neuroevolution nutzt evolutionäre Algorithmen — Selektion, Mutation, Rekombination —, um neuronale Netze zu gestalten, statt des Gradientenabstiegs, mit dem die meisten modernen KI-Systeme trainiert werden. Keine einzelne Kreatur lernt während ihres Lebens irgendetwas; stattdessen konkurrieren ganze Populationen von Netzen über Generationen hinweg, und die Verdrahtung, die funktioniert, wird vererbt.',
    'topic.neuroevolution.inSim':
      'Dieser gesamte Simulator ist ein Neuroevolutions-Experiment. Das Genom jeder Kreatur kodiert direkt die Verbindungen und Gewichte ihres neuronalen Netzes (siehe „Genotyp & Phänotyp“); nichts wird trainiert — nur gezüchtet.',

    'topic.stigmergy.title': 'Stigmergie (Pheromonkommunikation)',
    'topic.stigmergy.tagline': 'Koordination ohne Worte — über die Umgebung selbst.',
    'topic.stigmergy.body':
      'Stigmergie ist indirekte Koordination zwischen Individuen über Spuren, die sie in einer gemeinsamen Umgebung hinterlassen, statt über direkte Signale aneinander — das klassische Beispiel ist eine Ameisen-Pheromonspur, bei der die Markierung jeder Ameise die Wege späterer Ameisen beeinflusst, ohne dass je eine Ameise direkt mit einer anderen „kommuniziert“.',
    'topic.stigmergy.inSim':
      'Die Aktion „Pheromon aussenden“ lässt eine Kreatur an ihrem Standort eine Duftspur hinterlassen; die pheromonbezogenen Sensoren lassen andere Kreaturen sie erkennen und ihr folgen. Aktiviere das Pheromon-Overlay, um zu beobachten, wie Spuren in Echtzeit entstehen und verblassen.',

    'topic.kinSelection.title': 'Verwandtenselektion & Altruismus',
    'topic.kinSelection.tagline': 'Verwandten zu helfen kann eine erfolgreiche genetische Strategie sein.',
    'topic.kinSelection.body':
      'Ein Gen, das ein Individuum dazu bringt, sich für Verwandte zu opfern, kann sich trotzdem verbreiten, weil Verwandte Kopien desselben Gens tragen — ihnen zur Fortpflanzung zu verhelfen ist genetisch gesehen ein Umweg, sich selbst fortzupflanzen. Das ist Verwandtenselektion, die führende Erklärung für altruistisches Verhalten in der Natur, von Warnrufen bis zu Arbeiterinnen, die sich selbst nie fortpflanzen.',
    'topic.kinSelection.inSim':
      'Die Herausforderung „Altruismus“ teilt die Welt in eine „Opferzone“ und eine „Fortpflanzungszone“. Individuen in der Fortpflanzungszone werden Elternteile; die in der Opferzone pflanzen sich gar nicht fort — ein direkter, vereinfachter Test, ob selbstaufopferndes Verhalten trotzdem begünstigt werden kann.',

    'topic.adaptation.title': 'Anpassung an die Umwelt',
    'topic.adaptation.tagline': 'Dasselbe Merkmal kann hier helfen und dort schaden.',
    'topic.adaptation.body':
      'Anpassung ist der Prozess, durch den eine Population über Generationen hinweg besser zu ihrer lokalen Umwelt passt, weil Selektion auf vererbbare Variation wirkt. Unterschiedliche Umgebungen begünstigen unterschiedliche Merkmale — dickes Fell in der Kälte, dünnes in der Hitze —, und über verschiedene Umgebungen verteilte Populationen entwickeln sich entsprechend oft auseinander.',
    'topic.adaptation.inSim':
      'Terrain-Flecken tragen eine Temperatur, die die Bewegungsgeschwindigkeit verändert — kalt ist langsam, heiß ist schnell —, und Kreaturen können das direkt wahrnehmen. Probiere den Terraintyp „Temperaturverlauf“ aus und beobachte, ob sich die Bewegungsstrategien zwischen der kalten und der heißen Seite der Welt unterscheiden.',

    'topic.bottleneck.title': 'Populationsengpässe',
    'topic.bottleneck.tagline': 'Wenn fast alle sterben, beginnt die Evolution fast von vorn.',
    'topic.bottleneck.body':
      'Ein Populationsengpass ist ein scharfer, vorübergehender Einbruch der Populationsgröße — durch eine Katastrophe, eine Krankheit oder einen plötzlichen Umweltwandel —, der einen Großteil der genetischen Variation einer Population auf einen Schlag auslöschen kann, selbst wenn die Überlebenden nur Glückspilze und nicht die am besten Angepassten sind. Die Erholung von einem schweren Engpass kann eine Population noch viele Generationen lang deutlich weniger genetisch vielfältig hinterlassen als zuvor.',
    'topic.bottleneck.inSim':
      'Ist eine Selektionsherausforderung so hart, dass in einer Generation null Individuen sie bestehen, behandelt dieser Simulator das als vollständiges Aussterben und startet mit frischen, zufälligen Genomen neu — der extremstmögliche Engpass. Achte im Diagramm „Überlebende pro Generation“ auf einen plötzlichen Absturz auf null.',

    'topic.naturalSelection.realBiology':
      'In der lebendigen Natur gibt es keine einzelne Punktzahl zum Timer-Ende. Wetter, Nahrung, Krankheit und andere Tiere wirken zusammen, und Erfolg heißt, über ein ganzes Leben Nachkommen zu hinterlassen. Hier ist die Herausforderung, die du wählst, die ganze Umwelt, und sie wird nur geprüft, wenn die Uhr der Generation abläuft. Diese Bestehen-oder-nicht-Regel ist eine Entscheidung dieses Programms, kein Naturgesetz.',
    'topic.naturalSelection.misconception':
      'Ein häufiger Denkfehler: Die Kreaturen sehen so aus, als wollten sie in die sichere Zone. Das wollen sie nicht. Nichts in dieser Welt hat ein Ziel oder einen Plan. Wer die Regel zufällig erfüllt, bekommt mehr Kinder, und das ist nur eine Zählung. Diesen Irrtum nennt man manchmal Teleologie — die Vorstellung, die Natur steuere auf etwas zu.',

    'topic.genotypePhenotype.realBiology':
      'Ein echter Genotyp ist eine lange DNA-Sequenz. Körper, Entwicklung und Umgebung machen daraus das, was man sehen und messen kann, den Phänotyp. Dieses Modell überspringt den Körper. Jedes Gen ist hier schon eine Leitung in einem winzigen Gehirn, und die Farbe auf dem Bildschirm ist nur ein Fingerabdruck dieser Leitungen, damit verwandte Kreaturen ähnlich aussehen. Die feste Liste von Sensoren und Aktionen ist ebenfalls eine Programmgrenze: echte Tiere entstehen nicht aus diesem Menü.',
    'topic.genotypePhenotype.misconception':
      'Eine Wand zu berühren oder im Inspektor ein Neuron festzuhalten kann ändern, was eine Kreatur für den Rest ihres Lebens tut. Diese Änderung wird nicht in die Gene zurückgeschrieben, die ihre Kinder erben. Was im Leben dazukommt, wird nicht vererbt (die alte Idee namens Lamarckismus). Kinder bekommen eine Kopie der Genliste von der Geburt an, plus zufällige Kopierfehler.',

    'topic.mutation.realBiology':
      'In Zellen ist eine Mutation eine Veränderung der DNA beim Kopieren oder Reparieren. Die meisten Änderungen tun nichts oder schaden; wenige wirken sich später aus. Echte Raten sind meist winzig pro Buchstabe, und Zellen reparieren viel. Der Mutationsregler ist ein Modellknopf, damit man die Wirkung sehen kann. Er ist keine gemessene Rate aus einer echten Art.',
    'topic.mutation.misconception':
      'Den Regler hochzudrehen hilft den Kreaturen nicht, das zu erfinden, was sie brauchen. Eine Mutation ist ein Kopierunfall. Sie hat kein Ziel in Richtung der Überlebenszone und keine Ahnung, was nützlich wäre. Hilfreiche Änderungen sind die seltenen, die später zufällig mehr Nachkommen hinterlassen.',

    'topic.reproduction.realBiology':
      'Sex in der lebendigen Natur ist mehr als das Zusammenfügen zweier Listen. Meist gehört dazu, einen Partner zu finden, oft zwei Geschlechter, und ganze Chromosomen werden neu gemischt. Viele Lebewesen pflanzen sich auch ganz ohne Partner fort. Dieser Schalter wählt nur „ein Elternteil kopieren“ oder „zwei Genlisten mischen“. Körper, Paarung und die Mühe, einen Partner zu finden, fehlen.',
    'topic.reproduction.misconception':
      'Ein Elternteil wird nicht zu einer besseren Kreatur, nur weil es Kinder hat. Eine Änderung im Verhalten der Menge zeigt sich über Generationen daran, welche Genlisten in der Population häufig sind. Ein einzelnes Individuum beschließt nicht, sich anzupassen. Das Kind ist ein neues Individuum, kein Elternteil, das sich selbst verbessert hat.',

    'topic.selectionPressure.realBiology':
      'Echter Druck — Fressfeinde, Klima, knappe Nahrung, Krankheit — wirkt die ganze Zeit und verändert sich. Es gibt kein Tier, das in allem das beste ist. Hier ist eine einzelne Herausforderung der ganze Druck, und sie gilt als Ja oder Nein am Ende einer festen Schrittzahl. Wände, die du hinzufügst, sind Modellhindernisse mit derselben Idee: sie ändern, welche Wege noch funktionieren. Sie sind kein echter Lebensraum.',
    'topic.selectionPressure.misconception':
      'Ein Gehirn, das in einer Ecke gut zurechtkommt, steht nicht höher auf einer Leiter des Fortschritts. Wechsle die Regel, und dasselbe Gehirn kann schlecht abschneiden. „Passt zu dieser Regel“ ist nicht dasselbe wie weiter entwickelt, und es gibt keine Ziellinie, auf die die Population zusteuert.',

    'topic.geneticDrift.realBiology':
      'Drift ist echt. In einer kleinen Population verändert der Zufall — wer Pech hat, wer sich gerade nicht fortpflanzt — wie häufig Gene sind, auch wenn diese Gene weder helfen noch schaden. Die Natur hat keinen eigenen Drift-Schalter. Drift ist das, was nach einer Zufallsstichprobe übrig bleibt. Hier sieht man sie am deutlichsten, wenn die Population klein ist. Die Option für zufälliges Töten, falls du sie einschaltest, legt noch mehr Zufall obendrauf.',
    'topic.geneticDrift.misconception':
      'Eine Farbe, die den Bildschirm übernimmt, beweist nicht, dass sie die beste war, und sie erzeugt keinen festen Typ und keine neue Art. In einer kleinen Menge kann Glück ein Gen verbreiten. Ähnliche Farben bedeuten, dass ähnliche Genlisten gerade häufig sind. Diese Mischung kann sich später noch ändern. Die Kreaturen sind nicht in dauerhafte Arten eingeschlossen.',

    'topic.neuroevolution.realBiology':
      'Viele Tiere lernen in ihrem Leben, und ihre Gehirne wachsen und verändern sich mit Erfahrung. Neuroevolution ist eine Forschungsmethode: ein Netz durch Selektion, Mutation und Mischen entwerfen, statt es so zu trainieren, wie die meiste moderne KI trainiert wird. Sie beschreibt nicht, wie eine Maus ein Labyrinth lernt. Diese Kreaturen üben nicht und werden innerhalb eines Lebens nicht klüger. Nur die vererbte Verdrahtung ändert sich, und nur über Generationen.',
    'topic.neuroevolution.misconception':
      'Wenn du ein Neuron festhältst, kann sich das Verhalten dieser Kreatur ändern, bis sie stirbt. Ihre Kinder erben das Festhalten nicht. Aktivität im Gehirn während des Lebens schreibt die Gene nicht um. Dasselbe gilt für das Anstoßen an eine Wand: die Erfahrung bleibt in diesem Leben. Kopiert wird die Genliste, nicht die Lektion.',

    'topic.stigmergy.realBiology':
      'Ameisenstraßen sind ein echter Fall von Stigmergie: ein Stoff, der in der Welt liegen bleibt, ändert, was spätere Ameisen tun, und dann verblasst er. Echte Spuren nutzen viele Stoffe, echte Körper und Nahrung. Hier ist „Pheromon“ eine Zahl auf einem Feldraster, die mit einem Timer verblasst. Ein Sensor liest diese Zahl. Die Kreaturen riechen nicht im biologischen Sinn, und sie schicken einander keine Nachricht.',
    'topic.stigmergy.misconception':
      'Eine Spur ist kein Plan, und die Kreaturen versuchen nicht, zusammenzuarbeiten. Eine hinterlassene Markierung kann ändern, was eine spätere Kreatur tut. Das ist die Umgebung, die eine Spur trägt. Niemand hat sich auf ein Ziel geeinigt.',

    'topic.kinSelection.realBiology':
      'Verwandtenselektion ist eine echte Idee in der Biologie: ein Gen, das ein Tier dazu bringt, Verwandten zu helfen, kann sich verbreiten, weil Verwandte Kopien desselben Gens tragen können. Echte Verwandtschaft ist gemeinsame Abstammung, keine aufgemalte Zone auf dem Boden. Warnrufe und Arbeiterinnen und Arbeiter, die sich nicht fortpflanzen, sind untersuchte Fälle, keine Punktzahl. Diese Herausforderung verweigert einfach jedem die Elternschaft, der in der Opferzone steht. Das ist eine grobe Skizze, nicht das lebendige Muster.',
    'topic.kinSelection.misconception':
      'Eine Kreatur in der Opferzone entscheidet sich nicht, nett zu sein, und sie besteht auch keinen Charaktertest. Sie will nichts. Ob sich hilfreiches Verhalten verbreitet, ist eine Frage, welche Genlisten in der Population über Generationen noch kopiert werden — nicht, ob ein Individuum sich zum Opfer entschließt.',

    'topic.adaptation.realBiology':
      'In der Natur ist Anpassung eine Population, die über viele Generationen besser zu den örtlichen Bedingungen passt — zum Beispiel dichteres Fell, wo es kalt bleibt. Temperatur ändert hier nur, ob ein Schritt schneller oder langsamer ist. Die Kreaturen haben keine Körperwärme, kein Fell und keinen Stoffwechsel. Kalt und heiß sind Bewegungsmultiplikatoren, damit man eine Umwelt sieht, die nicht überall gleich ist. Sie sind kein Klima.',
    'topic.adaptation.misconception':
      'Eine einzelne Kreatur passt sich nicht an, indem sie in die Kälte läuft und sich daran gewöhnt. Wenn sich die Menge später auf der kalten Seite anders bewegt, dann weil andere Genlisten über Generationen mehr Nachkommen hinterlassen haben. Anpassung ist eine Geschichte der Population. Es ist nicht ein Individuum, das beschließt, sich zu ändern.',

    'topic.bottleneck.realBiology':
      'Ein Engpass in der Natur ist ein scharfer Einbruch der Anzahl, durch eine Katastrophe, eine Krankheit oder eine neue Gefahr. Überlebende haben oft Glück und sind keine ausgewählte Elite, und der Genpool kann noch lange eng bleiben, nachdem die Anzahl sich erholt hat. Die Natur löscht die Welt nicht und würfelt keine neue Zufalls-DNA, wenn die Zahl auf null fällt. Ein echtes Aussterben ist das Ende dieser Abstammungslinie. Der Neustart, den du hier siehst, ist eine Regel dieses Programms, damit noch etwas zu sehen bleibt, wenn niemand übrig ist.',
    'topic.bottleneck.misconception':
      'Die frischen Kreaturen nach einem Neustart sind nicht die nächste Stufe auf einer Leiter, und sie sind keine höher entwickelte Art. Sie sind eine neue Zufallsziehung. Das Aussterben hat niemanden befördert. Das Modell läuft weiter, weil das Programm das so vorsieht, nicht weil die Natur eine ausgestorbene Population durch eine bessere ersetzt.',

    'learn.realBiologyLabel': 'Echte Biologie vs. dieses Modell',
    'learn.misconceptionLabel': 'Häufiger Denkfehler',
    'learn.sourcesLabel': 'Quellen',
    'learn.sourcesNote': 'Die Texte in diesem Fenster sind für diese App geschrieben. Die Links sind zum Nachprüfen der Ideen. Nichts davon ist von diesen Seiten kopiert.',
    'learn.sourceNewTab': 'öffnet in einem neuen Tab',
    'learn.source.kattmann': 'Kattmann: Didaktische Rekonstruktion',
    'learn.source.evoprime': 'IPN-Projekt EvoPrime',
    'learn.source.spektrum': 'Spektrum-Lexikon der Biologie: Evolution',
    'learn.source.campbell': 'Campbell Biologie, 12. aktualisierte Auflage (Pearson 2025)',
    'learn.source.storch': 'Storch, Welsch und Wink: Evolutionsbiologie, 3. Auflage (Springer 2013)',
    'learn.source.serlo': 'Serlo: Evolutionsbiologie',

    'hint.regionLabel': 'Was passiert gerade?',
    'hint.openTopic': 'Mehr zu: {topic}',
    'hint.dismiss': 'Schließen',
    'hint.mute': 'Hinweise pausieren',
    'hint.unmute': 'Hinweise wieder zeigen',
    'hint.toggleOn': 'Hinweise an',
    'hint.toggleOff': 'Hinweise aus',
    'hint.generationSelection':
      'Eine Generation ist gerade zu Ende: {survivors} von {population} Kreaturen ({pct} %) haben die Überlebensregel erfüllt und sind Eltern geworden. Niemand hat einen Sieger ausgesucht — die Regel hat nur gezählt, wer sie erfüllt hat.',
    'hint.bottleneck':
      'Diesmal haben es viel weniger geschafft: {survivors} von {population} ({pct} %). Ein so scharfer Einbruch ist ein Populationsengpass — die meisten Genvarianten sind mit denen verschwunden, die keine Nachkommen hatten.',
    'hint.extinctionRestart':
      'Niemand hat die Überlebensregel erfüllt, also hat diese Welt mit ganz neuen Zufallsgenomen von vorn angefangen. Dieser Neustart ist eine Regel des Programms, nicht das, was die Natur tut, wenn eine Zahl auf null fällt.',
    'hint.ruleChallenge':
      'Du hast die Überlebensregel geändert. Was eben noch als gut genug galt, zählt jetzt vielleicht nicht mehr — schau, wer noch Nachkommen bekommt.',
    'hint.ruleMutation':
      'Du hast geändert, wie oft ein Gen mit einem zufälligen Fehler kopiert wird. Das betrifft nur Kinder, die ab jetzt geboren werden, nicht die Kreaturen, die schon auf dem Bildschirm sind.',
    'hint.ruleReproduction':
      'Du hast umgestellt, wie Kinder entstehen: eine Kopie von einem Elternteil oder eine Mischung aus zwei. Kreaturen, die schon leben, behalten die Gene, die sie haben.',
    'hint.ruleTerrain':
      'Du hast die Temperatur des Bodens geändert. Kälte verlangsamt einen Schritt, Hitze beschleunigt ihn — ein Ersatz für einen leichteren oder schwereren Ort, kein echtes Klima.',
    'hint.ruleBarrier':
      'Du hast die Wände geändert. Sie blockieren Bewegung, also hat sich der Weg geändert, der die Überlebensregel noch erfüllt. Die Wände sind ein Modellhindernis, kein Lebensraum.',
    'hint.geneticConvergence':
      'Viele Kreaturen haben jetzt fast dieselbe Farbe, ihre Gene sind also sehr ähnlich geworden. Das ist über Generationen in der Population passiert, nicht weil jede einzelne beschlossen hat, den anderen zu gleichen.',

    'experiments.title': 'Was wäre, wenn …?',
    'experiments.intro':
      'Optionale Ideen. Öffne eine, lass sie liegen, oder spiel weiter. Jede Karte steht für sich. In der Steuerung meint das Wort Herausforderung die Überlebensregel dieser Welt.',
    'experiments.trySetup': 'Diese Einstellung ausprobieren',
    'experiments.predict': 'Vermuten',
    'experiments.observe': 'Beobachten',
    'experiments.explain': 'Erklären',
    'experiments.showExplanation': 'Erklärung anzeigen',
    'experiments.hideExplanation': 'Erklärung ausblenden',
    'experiments.notScored': 'Diese Vermutungen sind nur für dich.',
    'experiments.controlLabel': 'Regler',
    'experiments.related': 'Weiterlesen',
    'experiments.guesses': 'Kurze Vermutungen',
    'glossary.openTopic': 'Mehr zu {topic}: {term}',

    'experiment.mutationRate.question': 'Was passiert, wenn du die Mutationsrate stark erhöhst?',
    'experiment.mutationRate.setup':
      'Der Regler heißt Punktmutationsrate. Diese Schaltfläche stellt ihn auf etwa 2 %. Die neue Rate gilt, wenn am Ende der Generation Kinder entstehen. Den Regler kannst du danach wieder verschieben.',
    'experiment.mutationRate.control': 'Punktmutationsrate',
    'experiment.mutationRate.predict1': 'Sehen die Kreaturen danach unterschiedlicher aus?',
    'experiment.mutationRate.predict2': 'Bleiben brauchbare Gehirne heil, oder gehen sie kaputt?',
    'experiment.mutationRate.chip1': 'Mehr verschiedene Farben',
    'experiment.mutationRate.chip2': 'Weniger Überlebende',
    'experiment.mutationRate.chip3': 'Fast keine Änderung',
    'experiment.mutationRate.observe':
      'Achte auf die Farben und auf die Kurve der Überlebenden pro Generation. Die Farbe kommt aus den Genen, deshalb bedeutet ein wildes Farbgemisch, dass der vererbte Code sich verstreut. Lass den Lauf bis zum Ende einer Generation weiterlaufen.',
    'experiment.mutationRate.explain':
      'Eine höhere Rate baut mehr zufällige Änderungen in jedes Kind ein. Die Menge sieht oft bunter aus. Dieselbe Zufälligkeit zerreißt aber auch Leitungen in den Mini-Gehirnen, sodass weniger Kreaturen die sichere Zone erreichen und die Kurve fallen kann. Eine Mutation ist auch bei Lebewesen ein Kopierunfall, und die meisten Änderungen nützen nichts. Hier ist die Rate ein Knopf. Echte Lebewesen haben diesen Knopf nicht.',

    'experiment.survivalRule.question': 'Was passiert, wenn du die Überlebensregel von der rechten Hälfte auf eine Ecke umstellst?',
    'experiment.survivalRule.setup':
      'Der Regler heißt Selektionsherausforderung. Der Name meint die Überlebensregel, die Prüfung am Ende einer Generation. Diese Schaltfläche stellt die Regel auf Beliebige Ecke. Für einen klaren Vorher-nachher-Vergleich stellst du zuerst selbst Rechte Hälfte ein und drückst dann die Schaltfläche. Die Regel kannst du sofort wieder ändern.',
    'experiment.survivalRule.control': 'Selektionsherausforderung',
    'experiment.survivalRule.predict1': 'Schaffen es dieselben Kreaturen noch?',
    'experiment.survivalRule.predict2': 'Braucht die Menge eine andere Art, sich zu bewegen?',
    'experiment.survivalRule.chip1': 'Nur wer die Ecke findet, besteht',
    'experiment.survivalRule.chip2': 'Alle bestehen weiter',
    'experiment.survivalRule.chip3': 'Die Kurve bleibt flach',
    'experiment.survivalRule.observe':
      'Schau, wo sich die Kreaturen sammeln, und ob die Zahl der Überlebenden direkt nach dem Generationsende fällt. Mit der Vorschau siehst du, wer die aktuelle Regel schon erfüllen würde.',
    'experiment.survivalRule.explain':
      'Die Überlebensregel ist der Selektionsdruck dieser Welt. Die rechte Hälfte lässt jede Kreatur auf der rechten Seite Kinder bekommen. Eine Ecke ist ein kleinerer Fleck, deshalb passen weniger Bewegungen. Einer Menge, der es gut ging, kann es plötzlich schlecht gehen. Über spätere Generationen können Bewegungen häufiger werden, die die Ecke erreichen. Das ist Anpassung in diesem Modell: eine Änderung in der Population, nicht eine Kreatur, die sich verbessern will. Die Regel ist eine Wahl im Programm, kein Naturgesetz.',

    'experiment.reproductionSeed.question': 'Was ändert sich zwischen sexueller und asexueller Fortpflanzung beim gleichen Start-Seed?',
    'experiment.reproductionSeed.setup':
      'Der Regler heißt Sexuelle Fortpflanzung (zwei Elternteile). Ein fairer Vergleich braucht dasselbe Glück am Start. Diese Schaltfläche schaltet einen festen Zufallsstart mit Seed {seed} ein und startet die Welt neu. Merk dir, ob zwei Elternteile an sind, schau ein paar Generationen zu, leg den Schalter um und drücke die Schaltfläche noch einmal. Nur dieser Schalter soll sich unterscheiden. Den festen Start kannst du danach wieder ausmachen.',
    'experiment.reproductionSeed.control': 'Sexuelle Fortpflanzung',
    'experiment.reproductionSeed.predict1': 'Bleibt die Menge mit nur einem Elternteil länger ähnlich?',
    'experiment.reproductionSeed.predict2': 'Mischt das Zusammenlegen zweier Eltern die Farben schneller neu?',
    'experiment.reproductionSeed.chip1': 'Mischen ändert die Farben schneller',
    'experiment.reproductionSeed.chip2': 'Ein Elternteil bleibt ruhiger',
    'experiment.reproductionSeed.chip3': 'Der Seed macht beide Läufe für immer gleich',
    'experiment.reproductionSeed.observe':
      'Achte in den ersten Generationen auf Farben und auf die Überlebendenkurve. Starte nach dem Umlegen des Fortpflanzungsschalters neu vom selben Seed, damit beide Läufe denselben Anfang haben.',
    'experiment.reproductionSeed.explain':
      'Bei einem Elternteil ist das Kind eine Kopie plus Mutation. Bei zwei Elternteilen ist das Kind eine Mischung aus beiden Genlisten, deshalb werden Unterschiede, die es schon gibt, neu gemischt, noch bevor eine neue Mutation dazukommt. Der feste Seed lässt die Zufallszahlen an derselben Stelle beginnen. So wird der Vergleich fair: gleiche Welt, gleiches Glück, ein Schalter. Echte sexuelle Fortpflanzung hat auch Körper, Partner und Chromosomen. Dieser Schalter hat das nicht.',

    'experiment.terrainTemperature.question': 'Was passiert, wenn der Boden kalt oder heiß wird?',
    'experiment.terrainTemperature.setup':
      'Der Regler heißt Terrain. Diese Schaltfläche wählt den Temperaturverlauf: eine Seite kalt, die andere heiß. Der Boden wechselt zum Start der nächsten Generation, genau wie das Terrain-Menü. Danach kannst du ein anderes Terrain wählen.',
    'experiment.terrainTemperature.control': 'Terrain',
    'experiment.terrainTemperature.predict1': 'Bewegen sich Kreaturen auf kaltem Boden langsamer?',
    'experiment.terrainTemperature.predict2': 'Funktioniert eine Bewegung auf der heißen Seite auch auf der kalten?',
    'experiment.terrainTemperature.chip1': 'Kälte bremst sie',
    'experiment.terrainTemperature.chip2': 'Hitze macht sie schneller',
    'experiment.terrainTemperature.chip3': 'Temperatur ändert nichts',
    'experiment.terrainTemperature.observe':
      'Blauer Boden ist kalt, bernsteinfarbener ist heiß. Schau, wie schnell Kreaturen jede Seite überqueren, und ob eine spätere Generation mehr Zeit dort verbringt, wo das Laufen leichter ist.',
    'experiment.terrainTemperature.explain':
      'In diesem Modell ändert Temperatur nur die Bewegungsgeschwindigkeit. Kalt bremst einen Schritt, heiß beschleunigt ihn. Niemand erfriert oder verbrennt. Es ist ein Stellvertreter, damit die Welt nicht überall gleich ist. Wenn sich spätere Generationen auf den beiden Seiten anders bewegen, ist das Anpassung der Population: manche vererbten Bewegungen haben mehr Nachkommen hinterlassen. Echte Hitze und Kälte wirken auf Körper auf viele Arten, nicht als einfache Tempoänderung.',

    'experiment.barriers.question': 'Was passiert, wenn du Wände einbaust, die den Weg in die sichere Zone versperren?',
    'experiment.barriers.setup':
      'Der Regler heißt Barrieren. Diese Schaltfläche setzt einen festen senkrechten Balken. Die Wand erscheint zum Start der nächsten Generation. Die sichere Zone bleibt die Überlebensregel, die du gewählt hast. Im selben Menü kannst du die Wand wieder entfernen.',
    'experiment.barriers.control': 'Barrieren',
    'experiment.barriers.predict1': 'Erreichen zuerst weniger Kreaturen die sichere Zone?',
    'experiment.barriers.predict2': 'Kann ein Weg um die Wand herum später häufig werden?',
    'experiment.barriers.chip1': 'Zuerst weniger Überlebende',
    'experiment.barriers.chip2': 'Die Wand beendet den Lauf',
    'experiment.barriers.chip3': 'Sie finden einen Weg herum',
    'experiment.barriers.observe':
      'Schau, wie Kreaturen auf die graue Wand treffen, und schau auf die Überlebendenkurve. Fällt die Kurve auf null, startet dieses Programm eine frische Population.',
    'experiment.barriers.explain':
      'Eine Wand ändert die Überlebensregel nicht. Sie ändert, wer den Ort erreichen kann, den die Regel belohnt. Kreaturen, die zufällig um die Wand herumkommen, bekommen Kinder. Die anderen nicht. Das ist natürliche Selektion auf einem schwereren Weg. Kommt niemand durch, fällt die Kurve auf null und das Programm startet neu. Dieser Neustart ist ein extremer Populationsengpass, und er ist eine Regel dieses Programms, nicht das, was die Natur tut. Die Wand zu berühren schreibt die Gene einer Kreatur nicht um.',
  },
};
