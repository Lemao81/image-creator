# package.json scripts

The user runs scripts on the Windows host, without a terminal, through pnpm's shell emulator. Write each script for that runner; the rules below assume `shellEmulator: true` in `pnpm-workspace.yaml`, so set it when a project lacks it.

## Naming

Prefix script names with a short tag for the tool it runs, followed by a colon (`bm:check`, `db:migrate`, `docker:up`). Scripts for the core build toolchain and for tests keep plain names (`start`, `typecheck`, `test:e2e`). Prefix a script that only other scripts call with `_` (`_gh:ci-run-id`).

## Shell syntax

- The emulator handles `VAR=x cmd`, `$VAR`, `&&`, `||`, `;`, `|`, `$( … )`, globs, and the builtins `echo`, `true`, `false` and `exit`, the same on every OS.
- For a conditional, arithmetic, or a command that differs by OS (`./gradlew` finds no `gradlew.bat`), write the step as `node -e "…"`, branching on `process.platform` and running commands with `execSync`.

## Chains

In a chain (`&&`, `run-s`), each step starts once the one before it exits:

- **Exits.** Every step but the last exits. A server or watcher mid-chain holds the chain at that step, with no error; put it last, or pass the flag that ends it (`docker compose up --detach`).
- **Asks nothing.** No terminal answers a prompt, so pass the flags that answer it up front.
- **Restores.** A chain that switches shared state for one run (another build variant, a temporary config) switches it back as its last step, which only runs once every step before it exits.

## Expo

In an Expo project, scripts that run `expo prebuild` belong to the host. A Gradle daemon on the host locks `android/.gradle`, so a `prebuild --clean` from a sandbox fails halfway and leaves `android/` partly deleted.
