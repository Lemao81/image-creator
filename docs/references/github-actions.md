# GitHub Actions

- Give each kind of check the project has its own job, so the jobs run in parallel and a failed run names the kind that broke (e.g. lint and typecheck, unit tests, E2E tests).
- Put the setup steps every job shares (toolchain, dependency install, code generation) in a composite action at `.github/actions/setup/action.yml`.
- Give every job and every step a `name`, in workflows and composite actions alike, so a run's page reads as a list of what happened.
- Take each tool version `package.json` pins from there: `pnpm/action-setup` reads `devEngines.packageManager` when given no `version`, and `actions/setup-node` reads `devEngines.runtime` through `node-version-file: package.json`. Write a version into a workflow only for a tool `package.json` leaves unpinned.
- When a job sets up pnpm and Node, cache only through `actions/setup-node` (`cache: pnpm`), with `pnpm/action-setup` running first.
- When a workflow runs Playwright, upload its traces on failure with `actions/upload-artifact`, named `playwright-traces`, from `path: test-results/local/`, with `retention-days: 7`.
- Pin each action to the full `vX.Y.Z` tag of its newest release (`actions/checkout@v7.0.1`). List the tags with `git ls-remote --tags --refs https://github.com/<owner>/<repo>.git`, which works in a sandbox where `gh` has no login.
