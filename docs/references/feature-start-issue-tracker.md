# Starting a feature

A feature moves through four stages. Stages 1 to 3 are user-invoked skills: only the user's typed command starts one. Stage 4 follows stage 3 in the same run. Stages 1, 2 and 4 end in a **hand-off**: the agent ends its turn by naming the next command for the user to type. A feature asked for in plain words starts with the hand-off to `/grill-with-docs`, unless it is small: the request settles the main behaviour and the change fits one commit. A small feature skips the stages: before writing code, list each case the request leaves open with the choice you propose, and wait for the user's answer.

1. `/grill-with-docs <idea>`: answer the numbered question rounds until every decision is settled; in an Expo project, these include asking for the **upgrade path**: migrate or guard an older install's state, or assume a fresh install. Resolved terms go into `GLOSSARY.md`, decisions that are hard to reverse into `docs/adr/`. Once the frontier is empty, ask the user to confirm the shared understanding. Done when they confirm. Hand-off: `/to-spec`.
2. `/to-spec`: confirm the proposed test seams; the conversation becomes `.scratch/NNN-<feature>/spec.md`. Done when `spec.md` records every decision settled in stage 1 and `GLOSSARY.md` holds a term for each domain concept it names. Hand-off: `/to-tickets`.
3. `/to-tickets`: approve the tracer-bullet breakdown; it becomes one issue file per ticket with its blockers. Done when every approved ticket has an issue file and every user story in `spec.md` is covered by an acceptance criterion. Continue with stage 4.
4. **Plan**: add `## Steps` to each issue and write `plan.md` (format below). Done when `plan.md` lists every issue's steps and every acceptance criterion is covered by one of them. Hand-off: "move on with the plan".

# Issue tracker

Issues, specs and plans live as local markdown files under `.scratch/NNN-<feature>/`; details in `docs/agents/issue-tracker.md`.
- `NNN` numbers features in the order they were started: three digits, one above the highest prefix already in `.scratch/` (`001-steadychime`, `002-chime-volume`). This numbered folder name replaces the plain `<feature-slug>` folder in `docs/agents/issue-tracker.md` and in the skills.
- Design features **test-first**, from the spec to each issue's steps. Choose unit or end-to-end for each test by the behaviour it proves, regardless of which the agent can run.
- Design a feature's input rules (normalise, refuse, fall back to a default) as a **functional core**: pure functions. The code that receives the input, such as a request or event handler, only loads, calls them and stores the result.
- Issues are sized by feature, however many commits that takes. Each has acceptance criteria and lists its work as numbered `## Steps`; one step is exactly one commit.
- `.scratch/NNN-<feature>/plan.md` has one `## [NN Issue title](issues/NN-slug.md)` heading per issue, with its steps below as checkboxes (`- [ ] 1.1 Step title`) in execution order. 📦 marks a step that edits `package.json`. In an Expo project, 🔧 marks one that changes native config (`app.json` plugins or permissions, `modules/`).
- Decisions that must wait until work starts go under `## Open decisions (ask the user before starting)`.
- Documentation an issue asks for goes where its reader looks: instructions for people in `README.md` or `docs/`, and in `CLAUDE.md` or `AGENTS.md` only a pointer an agent needs.
