# Feature Specification: Evolution Simulator as a learning app

**Feature Branch**: `001-learning-app`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "This project is primarily a learning app: an interactive way to learn how evolution, natural selection, and neuroevolution work. The web app is the main product. Pin down scope before more features."

## Kurz auf Deutsch

Das Produkt ist eine Lern-App im Browser, kein Forschungswerkzeug und kein zweites C++-Programm. Alle können sie nutzen, ohne Altersgrenze und ohne Vorkenntnisse; wer mehr will, findet Tiefe. Kein Unterricht und keine Lehrer-Werkzeuge. Menschen sollen zusehen, Knöpfe drehen und lesen können, warum manche Kreaturen überleben und wie ein kleines Gehirn aus dem Erbgut entsteht. Schon da: laufende Welt, Lern-Tafel mit elf Themen, Erklärungen an den Knöpfen, Kreaturen-Inspektor, Englisch und Deutsch. Englisch darf zuerst kommen, Deutsch wird nachgezogen, bevor das nächste Feature erscheint. Noch nicht da: zuerst eine geführte Übung, danach erst die öffentliche Seite, dann Kästen „echte Biologie gegen Modell“, Speicherstand, übersetzte Beschriftungen im Gehirn-Bild, GIF ganz hinten. Das C++-Programm bleibt Referenz. Konten und ein eigener Server sind draußen.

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

**Why this priority**: Neuroevolution is half the lesson. The inspector and brain diagram already support this journey. Guided lessons can come later and still point here.

**Independent Test**: Select a living creature, read the inspector, and open the neuroevolution topic. The diagram shows sensors, neurons, and actions.

**Acceptance Scenarios**:

1. **Given** a running world, **When** the learner selects a creature, **Then** they see its age, location, genome size, and a diagram of its neural net.
2. **Given** the GPU brain is selected, **When** the learner watches the diagram during a run, **Then** the neuron values match the values the brain is actually using, and switching back to the CPU continues from those values.

---

### User Story 4 - Follow a short guided experiment (Priority: P2)

A learner who does not know which knob to turn can follow a short, ordered scenario: do this, watch that, then read why. The scenario uses the existing world, Learn topics, and inspector. It does not require a new simulation engine.

**Why this priority**: The app can already be explored freely. It does not yet lead a newcomer through one idea from start to finish. That path is the next learning feature, not a replacement for the sandbox.

**Independent Test**: Complete one shipped scenario from a fresh load without using any control that the scenario did not name, and reach its closing explanation.

**Acceptance Scenarios**:

1. **Given** a new session, **When** the learner starts a guided scenario, **Then** they get a short sequence of actions and a way to leave the scenario and return to free play. English may appear first; German is in place before the next feature ships.
2. **Given** a finished scenario, **When** the learner reads the closing text, **Then** it states the idea and at least one way this simulator simplifies real biology.

---

### Edge Cases

- The browser has no WebGPU. The lesson still runs on the CPU, and the GPU control explains that it is unavailable. The explanation of the brain does not depend on the GPU.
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
- **FR-008**: A session MUST run entirely in the browser. The project MUST NOT add accounts, a hosted save, or a server of its own.
- **FR-009**: The default world MUST stay usable on an ordinary laptop without a discrete GPU. The GPU backend stays optional.
- **FR-010**: The C++ `biosim4` program MUST remain buildable as the reference. New learning features are NOT required to be duplicated there.
- **FR-011**: The app MUST NOT present itself as research-grade or as a bit-identical replay of upstream biosim4.
- **FR-012**: Guided scenarios, once added, MUST be completable in the web app using the existing simulation, Learn panel, and inspector. They are for a person learning alone. English MAY ship first; German MUST be present before the next feature ships (FR-006).
- **FR-013**: The audience is everyone. There is no age limit and no age gate. Content MUST be understandable for a curious layperson with no biology or computer-science background, in plain language, and MUST still offer depth for people who want it.
- **FR-014**: The target is self-directed learners only. Teacher dashboards, lesson authoring, and class management MUST NOT be built.

### Key Entities

- **Learner**: A person using the web app to understand an idea. Not an account.
- **Topic**: One explanation (idea plus "in this simulator"), in English and German, optionally opened from a control.
- **Scenario**: An ordered, short experiment that points at topics and controls. Not built yet.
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
- **SC-007**: When a guided scenario ships, a learner can finish it from a fresh session and read a closing note that separates the idea from the model.

## Scope

### In scope

- The web app as the product: live world, controls, history, Learn panel, control tips, creature inspector, brain diagram, English and German, light and dark theme.
- Explanations that tie a visible control or event to an evolutionary or neuroevolution idea, including an explicit distinction from real biology.
- Guided experiments that reuse the current simulation rather than a second engine.
- CPU and GPU as two ways to run the same brain, with tests.
- Sharing what you see with the exports that already exist (picture, config JSON, survivor table, WebM video, brain SVG), as support for learning, not as a media product.

### Out of scope, or maintenance only

- **C++ `biosim4`**: reference and upstream lineage. Bug fixes that keep it compiling and running are in bounds. New learning features are not ported there by default. It is not the nicer interface.
- **Research-grade work**: matching upstream random numbers bit for bit, adding algorithms so the project can publish results, or growing the sensor and action set to chase a paper.
- **Accounts, a backend, hosted worlds, multiplayer, or telemetry.**
- **A code of conduct, CODEOWNERS, or a monorepo restructure.** Not part of this product scope.
- **Classroom tools**: teacher dashboards, lesson authoring, and class management. A teacher may still open the app like anyone else.
- **More languages than English and German.**

## Prioritized feature backlog

Derived from what the app already is and from gaps named in `webapp/README.md` and the Learn/i18n code. Priority is learning value for a non-expert, not engineering novelty.

| Priority | Item | Why it is here | State |
| --- | --- | --- | --- |
| P1 | Guided lessons / scenarios | Free play plus a glossary teaches browsing. A short path ("change this, watch that") teaches the idea. Uses the world, topics, and inspector that already exist. Scenarios are ones we ship for a person learning alone, not a tool for a teacher to author or assign to a class. | Not built. The first finished lesson is also the gate for the public site. |
| P1 | A public page a learner can open without installing Node | The product is the web app, and the audience does not program. Today the door is `npm run dev`. GitHub Pages is the place it will go. | Not built. Deploy only once the first guided lesson is finished. That completion is the gate. Do not publish the site before then. |
| P2 | "Real biology" boxes | Topics already have an "In this simulator" section. They do not yet have a standing box that says how the living world differs. That is the accuracy principle made visible. | Partial (simulator mapping exists; the contrast box does not). |
| P2 | Save and load a running world | A learner cannot yet pause a demonstration and resume the same creatures, positions, and brains. Config JSON and a seed are not a full save. Client-only: a file on the learner's machine, not an account. | Not built. Named in the web app README. |
| P3 | Translated labels inside the brain diagram | The rest of the UI and the Learn panel are English and German. The short sensor and action names inside the diagram SVG are not. | Known gap, called out in the web app README. |
| P3 | GIF export | WebM video already covers recording. GIF was noted as a possible extra for places that will not play WebM. It does not teach a new idea. | Not built. Do not do it ahead of the P1 and P2 items. |

## Assumptions

- The audience is everyone, with no age limit. People learn on their own. Classroom products are out of scope.
- English and German are the only interface languages. English may ship first; German is caught up before the next feature.
- The public site is GitHub Pages, and it waits until the first guided lesson is finished.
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
4. **Public site.** GitHub Pages deploys only after the first guided lesson is finished. That completion is the gate.
