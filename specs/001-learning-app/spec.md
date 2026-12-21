# Feature Specification: Evolution Simulator as a learning app

**Feature Branch**: `001-learning-app`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "This project is primarily a learning app: an interactive way to learn how evolution, natural selection, and neuroevolution work. The web app is the main product. Pin down scope before more features."

## Kurz auf Deutsch

Das Produkt ist eine Lern-App im Browser, kein Forschungswerkzeug und kein zweites C++-Programm. Alle können sie nutzen, ohne Altersgrenze und ohne Vorkenntnisse; wer mehr will, findet Tiefe. Kein Unterricht und keine Lehrer-Werkzeuge. Es ist ein offener Sandkasten, kein Kurs und keine öffentliche Website: jede Person startet die App selbst. Menschen sollen zusehen, Knöpfe drehen und lesen können, warum manche Kreaturen überleben und wie ein kleines Gehirn aus dem Erbgut entsteht. Schon da: laufende Welt, Lern-Tafel mit elf Themen, Erklärungen an den Knöpfen, Kreaturen-Inspektor, Englisch und Deutsch, Hinweise „Was passiert gerade?“, Kästen „echte Biologie gegen Modell“, freiwillige Versuchs-Karten, Glossar-Links, ein freiwilliges Beobachtungsjournal und das Speichern und Laden eines Laufs auf dem eigenen Rechner. Englisch darf zuerst kommen, Deutsch wird nachgezogen, bevor das nächste Feature erscheint. Übersetzte Beschriftungen im Gehirn-Bild und GIF bleiben ganz hinten. Texte stützen sich auf nachprüfbare Quellen. Das C++-Programm bleibt Referenz. Konten und ein eigener Server sind draußen.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Watch selection happen (Priority: P1)

A person who does not program opens the web app, starts a world, and can see creatures live, die, and reproduce. They can tell, from the screen and the Learn panel, that survival depends on a chosen challenge rather than on a hidden score.

**Why this priority**: Without a running world tied to a plain explanation, there is no learning app. This journey already exists and is the product's core.

**Independent Test**: Open the web app, press play, open the Learn topic on natural selection, and confirm the text names both the idea and what this simulator does.

**Acceptance Scenarios**:

1. **Given** a freshly opened web app, **When** the learner lets a generation finish, **Then** they can see that some creatures survived the active challenge and that a new generation replaced the last one.
2. **Given** the Learn panel, **When** the learner opens natural selection, **Then** the text explains the idea and has a separate note on how this simulator applies it.

---

### User Story 2 - Connect a control to an idea (Priority: P1)

A learner changes one setting (challenge, mutation, sexual or asexual reproduction, or a similar control) and can open a short explanation of that idea without hunting through a manual. The explanation matches the control they are looking at.

**Why this priority**: The sandbox only teaches if the knobs are attached to words. The `?` tips and the Learn panel already do this for the current topics.

**Independent Test**: From the control panel, open the linked Learn topic for mutation and for reproduction, in both English and German.

**Acceptance Scenarios**:

1. **Given** the control panel, **When** the learner opens the tip for a control that has a Learn topic, **Then** the panel opens on that topic.
2. **Given** either language, **When** the learner switches language and reopens the same topic, **Then** the same idea is present in the other language.

---

### User Story 3 - Look inside one creature (Priority: P2)

A learner clicks a creature and can see that it has a genome, a small brain (sensors, inner neurons, actions), parents, and a place in the world. They can tell the brain is built from the genome, not trained like a chatbot.

**Why this priority**: Neuroevolution is half of what the sandbox is for. The inspector and brain diagram already support this journey.

**Independent Test**: Select a living creature, read the inspector, and open the neuroevolution topic. The diagram shows sensors, neurons, and actions.

**Acceptance Scenarios**:

1. **Given** a running world, **When** the learner selects a creature, **Then** they see its age, location, genome size, and a diagram of its neural net.
2. **Given** the GPU brain is selected, **When** the learner watches the diagram during a run, **Then** the neuron values match the values the brain is actually using, and switching back to the CPU continues from those values.

---

### User Story 4 - Notice an idea without leaving the sandbox (Priority: P2)

The product stays an open sandbox. Learning is embedded in free play, not a course and not a required path. A learner can ignore every hint and still run the world. When something notable happens, a dismissible "What's happening?" hint can point at an existing Learn topic. Optional experiment cards, contrast boxes, and glossary links sit in the same world. A private observation journal and save/load of a run are already there; both stay on the learner's computer, and both can be ignored.

**Why this priority**: Free play is the product. These patterns help a newcomer notice an idea without turning the app into a sequence they must finish.

**Independent Test**: End a generation, crash the survivor curve, or change the selection rule, then dismiss the hint and keep playing. Open one optional experiment card, skip it, and confirm nothing else is blocked.

**Acceptance Scenarios**:

1. **Given** a running world, **When** a generation ends, the survivor curve crashes, or the learner changes the selection rule, **Then** a dismissible "What's happening?" hint appears, linked to an existing Learn topic, and dismissing it leaves free play intact.
2. **Given** an optional experiment card, **When** the learner ignores it, **Then** the world keeps running and no later card is required.
3. **Given** the observation journal, **When** the learner leaves it collapsed, **Then** the world keeps running and nothing asks them to write a note.
4. **Given** a saved run file, **When** the learner loads it, **Then** the same settings, generation, and creatures come back. A damaged file leaves the current world alone and says what is wrong, in the learner's language.

---

### Edge Cases

- The browser has no WebGPU. The world still runs on the CPU, and the GPU control explains that it is unavailable. The explanation of the brain does not depend on the GPU.
- A challenge wipes out every creature. The app restarts that generation from new random genomes. The bottleneck topic describes this as the model's extreme case, not as a law of nature.
- The learner switches language in the middle of a run. Topics and controls follow the new language. Text that is not translated yet shows the English wording instead of a blank string. German for that feature is filled in before the next feature ships.
- Deterministic mode is on and true-random kills are off. The same seed produces the same run, so a learner can repeat a demonstration.
- True-random kills are on. That run is intentionally not repeatable. The control says so.
- The learner's laptop is ordinary and has no discrete GPU. The default world stays usable. They are not required to switch on the GPU.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The web app MUST remain the learner-facing product. A person can run a world, read explanations, and inspect a creature without building the C++ program.
- **FR-002**: The app MUST keep a Learn panel that explains the ideas in plain language and says how this simulator maps to each idea. The current eleven topics (natural selection, genotype and phenotype, mutation, reproduction, selection pressure, genetic drift, neuroevolution, stigmergy, kin selection and altruism, adaptation, and population bottlenecks) stay available in English and German.
- **FR-003**: Controls that correspond to a Learn topic MUST be able to open that topic.
- **FR-004**: The creature inspector MUST show a living creature's status and a diagram of its neural net (sensors, inner neurons, actions).
- **FR-005**: Explanations MUST separate the real-world idea from the simulator's simplification. Where that separation is only implied today, later copy adds an explicit "real biology" note. See the backlog.
- **FR-006**: Learner-facing UI text MUST exist in English and German. English MAY ship first. German MUST follow shortly and MUST be caught up before the next feature ships. A missing German string MUST NOT render as a blank.
- **FR-007**: CPU and GPU neural-net evaluation MUST follow the same rules, guarded by the existing automated parity and determinism tests. A live GPU MAY differ only by the documented 32-bit rounding.
- **FR-008**: A session MUST run entirely in the browser on a machine the learner starts themselves. The project MUST NOT add accounts, a hosted save, or a server of its own, and MUST NOT publish the web app (no public site, no GitHub Pages). The Dockerfile builds only the C++ program.
- **FR-009**: The default world MUST stay usable on an ordinary laptop without a discrete GPU. The GPU backend stays optional.
- **FR-010**: The C++ `biosim4` program MUST remain buildable as the reference. New learning features are NOT required to be duplicated there.
- **FR-011**: The app MUST NOT present itself as research-grade or as a bit-identical replay of upstream biosim4.
- **FR-012**: The app MUST stay an open sandbox. Learning support MUST be embedded in free play and MUST NOT be a required course or guided path. These patterns are in the app, and none of them is required: (a) dismissible contextual "What's happening?" hints triggered by the end of a generation, a crash of the survivor curve, or a change of the selection rule, each linked to an existing Learn topic; (b) "real biology versus the model" boxes, plus the misconceptions of teleology, Lamarckism, fixed types, and a ladder of progress; (c) optional experiment cards that follow Predict, Observe, Explain, tied to existing sliders, with no required order; (d) inline glossary links to the Learn topics; (e) a local observation journal and save/load of a run. Notes and quick slots stay in the browser. A run file stays on the learner's computer. A damaged file MUST NOT change the running world. English MAY ship first; German MUST be present before the next feature ships (FR-006). Educational text in these patterns MUST follow the source list below.
- **FR-013**: The audience is everyone. There is no age limit and no age gate. Content MUST be understandable for a curious layperson with no biology or computer-science background, in plain language, and MUST still offer depth for people who want it.
- **FR-014**: The target is self-directed learners only. Teacher dashboards, lesson authoring, and class management MUST NOT be built.

### Key Entities

- **Learner**: A person using the web app to understand an idea. Not an account.
- **Topic**: One explanation (idea plus "in this simulator"), in English and German, optionally opened from a control.
- **Experiment card**: An optional Predict-Observe-Explain prompt tied to one existing control. Shown as a collapsed, unordered "What if…?" list in the control sidebar. No required order. Built.
- **Glossary link**: An inline term in a Learn topic or an experiment card. It opens that topic. The topic already on screen is not linked to itself. Built.
- **Hint**: A dismissible "What's happening?" note tied to a sim event and a Learn topic. Built.
- **Journal entry**: An optional Predict-Observe-Explain note stored on the learner's machine, with a short record of the run it was written against. Not an account.
- **Run file**: A versioned JSON snapshot of one world (settings, creatures, positions, brains, and the random streams), stored on the learner's computer. Not an account and not a hosted save.
- **Creature**: One individual with a genome, a neural net, a place, and optional parents.
- **Run**: One world over generations, with a challenge, a seed when deterministic, and a compute backend (CPU or GPU).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A person who does not program can start the web app, watch one generation, and open the natural-selection topic without using the C++ README or a compiler.
- **SC-002**: All eleven current Learn topics open in both English and German, and each one includes a statement of how this simulator uses the idea.
- **SC-003**: From the control panel, a learner can jump from a linked control to the matching topic.
- **SC-004**: Selecting a living creature shows its neural-net diagram, and the diagram's neuron values are the ones the running brain is using.
- **SC-005**: Automated tests for same-seed repeatability and CPU-versus-GPU-logic parity pass in the web app CI workflow.
- **SC-006**: No learning feature requires an account or a server operated by this project.
- **SC-007**: When the first sandbox hint ships, a learner can dismiss it and keep playing. Skipping an experiment card blocks nothing. No pattern requires finishing another one first, and none of them depend on a public website.
- **SC-008**: A learner can leave the observation journal collapsed for a whole session. They can save a run to a file and load it back without an account. A file that is not a valid save does not change the world they already have open.

## Scope

### In scope

- The web app as the product: live world, controls, history, Learn panel, control tips, creature inspector, brain diagram, English and German, light and dark theme.
- Explanations that tie a visible control or event to an evolutionary or neuroevolution idea, including an explicit distinction from real biology.
- Sandbox-embedded learning: dismissible event hints, real-biology contrast boxes, optional experiment cards, glossary links, and a local journal with save/load of a run. No required path and no public site.
- CPU and GPU as two ways to run the same brain, with tests.
- Sharing what you see with the exports that already exist (picture, config JSON, survivor table, WebM video, brain SVG), as support for learning, not as a media product.

### Out of scope, or maintenance only

- **C++ `biosim4`**: reference and upstream lineage. Bug fixes that keep it compiling and running are in bounds. New learning features are not ported there by default. It is not the nicer interface.
- **Research-grade work**: matching upstream random numbers bit for bit, adding algorithms so the project can publish results, or growing the sensor and action set to chase a paper.
- **Accounts, a backend, hosted worlds, a public website, GitHub Pages, multiplayer, or telemetry.** Everyone runs the web app themselves.
- **A code of conduct, CODEOWNERS, or a monorepo restructure.** Not part of this product scope.
- **Classroom tools**: teacher dashboards, lesson authoring, and class management. A teacher may still open the app like anyone else.
- **More languages than English and German.**

## Prioritized feature backlog

Derived from what the app already is and from gaps named in `webapp/README.md` and the Learn/i18n code. Priority is learning value for a non-expert, not engineering novelty.

| Priority | Item | Why it is here | State |
| --- | --- | --- | --- |
| (a) | Dismissible "What's happening?" hints | When a generation ends, the survivor curve crashes, or the learner changes the selection rule, a hint linked to an existing Learn topic can name what just happened. Dismissing it returns to free play. | Built. |
| (b) | "Real biology versus the model" boxes, plus misconceptions | Each topic says how the living world differs, and names teleology, Lamarckism, fixed types, and the ladder of progress. | Built. Each topic has a real-biology note and a misconception note. |
| (c) | Optional experiment cards | Predict, Observe, Explain, tied to sliders that already exist. No required order. Ignoring a card changes nothing. | Built. Collapsed "What if…?" list: mutation rate, survival rule, sexual vs asexual with a shared seed, terrain temperature, barriers. |
| (d) | Inline glossary links | The `?` tips already open Learn topics from controls. Running explanation text should link the same topics in place. | Built. Learn topic text and experiment card text link terms in English and German. |
| (e) | Local observation journal and save/load of a run | A private notebook on the learner's machine, plus a versioned file of the running world (creatures, positions, brains, settings). Quick slots stay in the browser. Config JSON alone is not that save. | Built. Local only. No account and no upload. |
| P3 | Translated labels inside the brain diagram | The rest of the UI and the Learn panel are English and German. The short sensor and action names inside the diagram SVG are not. | Known gap, called out in the web app README. |
| P3 | GIF export | WebM video already covers recording. GIF was noted as a possible extra for places that will not play WebM. It does not teach a new idea. | Not built. Do not do it ahead of (a) through (d). |

## Assumptions

- The audience is everyone, with no age limit. People learn on their own. Classroom products are out of scope.
- English and German are the only interface languages. English may ship first; German is caught up before the next feature.
- There is no public website and no GitHub Pages deploy. Everyone runs the web app themselves. The Dockerfile builds only the C++ program.
- Learners have a current desktop browser. A phone layout is not required for this scope.
- The existing eleven topics, inspector, and CPU/GPU split are the baseline to keep, not features to redesign.
- "Ordinary laptop" means a machine that can run a modern browser; it does not mean a measured frame-rate target. No frame-rate number is promised here.
- True-random kill rolls stay an optional switch, off by default, and are not part of the learning path.
- The C++ program stays in this repository as the reference. Removing it is not assumed.

## Resolved decisions

The questions that were open on 2026-12-01 are closed:

1. **Audience.** Everyone. No age limit and no age gate. Plain language for curious laypeople with no biology or computer-science background, with depth available for people who want it.
2. **Classroom.** Not a goal. Self-directed learners only. Teacher dashboards, lesson authoring, and class management are out of scope.
3. **Languages.** English may ship first. German follows shortly and is caught up before the next feature ships.
4. **Hosting.** No public hosting. GitHub Pages is not a goal. Everyone runs the web app themselves. The Dockerfile is only for the C++ program.
5. **Shape of learning.** An open sandbox, not guided lessons. The embedded patterns in FR-012, (a) through (e), are in the app. None of them is required.

## Sources for educational text

Explanations of real biology rest on these. Link them. Do not paste long passages into the repo: this project is MIT, and copying a share-alike text would conflict with that license.

- Ulrich Kattmann, Didaktische Rekonstruktion. <https://uol.de/ulrich-kattmann/schwerpunkte/didaktische-rekonstruktion>
- IPN, EvoPrime. <https://www.leibniz-ipn.de/de/forschen/projekte/evoprime>
- Spektrum der Wissenschaft, Lexikon der Biologie. <https://www.spektrum.de/lexikon/biologie/>
- Campbell Biologie, German edition (textbook; cite the edition you used, do not reproduce chapters).
- Storch, Welsch, and Wink, Evolutionsbiologie (textbook; cite the edition you used, do not reproduce chapters).
- Serlo, Evolutionsbiologie, CC BY-SA 4.0. <https://de.serlo.org/biologie/23402/evolutionsbiologie> Link this page. Do not copy long texts into the MIT-licensed repo.
