# Evolution Simulator Constitution

## Kurz auf Deutsch

Dies ist vor allem eine Lern-App: man soll verstehen, wie Evolution, natürliche Selektion und Neuroevolution funktionieren. Die Browser-App ist das Produkt. Jede Änderung muss beim Verstehen helfen. Das Programm muss klar sagen, was echtes Biologie-Wissen ist und was nur das vereinfachte Modell tut. Texte sind auf Englisch und Deutsch. Prozessor und Grafikkarte rechnen nach denselben Regeln, mit Tests. Es gibt keinen Server und kein Konto. Es muss auf einem normalen Laptop benutzbar bleiben. Das C++-Programm bleibt die Referenz und wird nicht zum zweiten Produkt ausgebaut.

## Core Principles

### I. Learning first

The product is an interactive way to learn how evolution, natural selection, and neuroevolution work. The web app is the main product. Every feature must help a learner understand something they can watch or change in that app. A change that only adds spectacle, research machinery, or developer convenience, and does not help that understanding, does not belong.

### II. Accuracy: model versus real biology

The simulation is a small, deliberate model, not a nature documentary and not a research instrument. Explanations name the real idea, then say how this program simplifies it. A rule that exists so the program stays playable (a challenge score, a fixed sensor list, a restart after total extinction) is labeled as a model choice. The app must not leave a learner thinking the model and the living world are the same thing.

### III. Clear for people who do not program

A learner can start, watch, and read without a compiler, a terminal, or prior vocabulary. Controls say what they change. Explanations use plain language first and the technical name second. The C++ build is not the front door.

### IV. English and German stay together

Learner-facing text ships in English and German. A new explanation, label, or lesson is not done while one language is missing. Compact technical tokens drawn inside the brain diagram are a known gap: they are tracked and closed, not quietly treated as finished.

### V. The two brains agree, and tests keep it that way

CPU and GPU neural-net evaluation follow the same rules. Deterministic mode repeats a run from the same seed. Automated tests cover that parity and that repeatability. A change that makes the backends disagree, without a documented and tested reason, does not ship. Real GPU math uses 32-bit `tanh`, so a live graphics card can differ by a tiny rounding error. That limit stays written down. It is not a second set of rules.

### VI. The learner's computer is enough

The simulation runs in the browser. There is no account, no database, and no server operated by this project. An optional fetch of a public randomness beacon for kill rolls may remain, off by default. It is not required to learn, and it is not a backend.

### VII. An ordinary laptop is the target machine

A default run stays watchable and readable on a typical laptop, including one without a powerful graphics card. The GPU path is an optional speed-up, not a requirement. A feature that only works on a high-end machine is out of scope unless it has a usable fallback.

## Product boundaries

- The web app is the product learners are invited to use.
- The C++ program (`biosim4`) is the reference and the upstream lineage. Keep it building. Do not grow it into a second product or a research platform.
- Do not add accounts, hosted saves, multiplayer, or a service we operate.
- Do not chase bit-identical matches with upstream biosim4, extra sensors from papers, or other research-grade machinery unless a lesson needs that exact point and the constitution's other principles still hold.

## Quality gates

- Web app changes pass lint, typecheck/build, and the automated tests, including CPU-versus-GPU-logic parity and same-seed repeatability.
- Learner-facing copy lands in English and German together.
- A specification that conflicts with this constitution is rewritten before implementation.

## Governance

This constitution outranks convenience and local habit. Later specs and plans are checked against it. Changing it is a deliberate edit in a pull request, with the version below updated and a short note of what changed. The web app README and `CONTRIBUTING.md` describe how to run the product. They do not override these principles.

**Version**: 1.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
