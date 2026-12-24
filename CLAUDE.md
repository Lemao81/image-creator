## General Notes

This file is shared across projects: a rule naming a technology applies only where the project uses it. Plan features from the code, its requirements and the decisions made with the user.

## Session start

- Before the first tool run of a session, run the checks in `docs/references/session-setup.md`.

## Collaboration

- Treat a question, `can you …?` included, as a request for its answer: run any reversible check that firms it up and revert it; propose the action asked about, showing in full any script, hook or config it adds, and wait for the go-ahead.
- When the sandbox firewall blocks a documentation site, stop and list every docs domain the task still needs; resume once the user has unblocked them or says to go without them. A subagent stops the same way and returns the list as its result.
- Write every command you suggest for the user to run as a PowerShell command, in syntax PowerShell 5 and later accept. When you need its output to troubleshoot, have it write the output to a file; it runs in the repo root.

## Packages

- Use pnpm as frontend package manager, and run project CLIs with `pnpm exec` (`pnpm exec expo export`).
- When adding or bumping a package, pick its newest version published longer ago than `minimumReleaseAge` in `pnpm-workspace.yaml` (dates from `pnpm view <package> time`).
- In a local sandbox, install only with `pnpm install --frozen-lockfile`. To change dependencies, edit `package.json` and tell the user to run the install on the host; run the frozen install here too whenever the user reports an install on the host, or `[ pnpm-lock.yaml -nt node_modules/.pnpm-workspace-state-v1.json ]` holds before a tool run.

## Editing

- Before editing `CLAUDE.md`, `AGENTS.md`, `.*/skills/`, `docs/references/` or `docs/agents/`, load `writing-for-agents` and check each edit against it before proposing or making it, and report what the check changed. Before proposing a rule, cut every clause the agent would act the same without; put your explanation in the reply.
- Write no comments; add a tool directive (e.g. a lint suppression) only on explicit instruction.
- In Markdown, write each paragraph, bullet or table cell as one line, however long; break lines only between elements.
- Whenever you have edited files Biome or ESLint check, run each tool's fixer on them (`eslint --fix`, then `biome check --write`) before handing back to the user.
- Fix every finding a check reports, whether from your own run or a failed pre-commit hook, in the code. Ask first before a suppression comment, a linter config change, `--no-verify`, a fix that changes behaviour, or an edit to files outside the commit.
- After creating a file that belongs in the repository, run `git add` on it right away so it is tracked rather than left untracked.
- Keep `README.md` as it is through a change, except to correct a statement the change makes wrong.

## Commits

- Before committing, load `commit-messages` and read `docs/references/committing.md`.
- Never execute `git commit` on your own without explicit instruction.

## Shortcuts

- When a user message starts with `wfa:` or asks to use wfa (`writing-for-agents`), treat every Markdown file it leads you to edit as an agent document (see the first rule under Editing).

## References

- A reference rule outranks existing code: where the two differ, write new and changed code by the rule, and name the differing code in your report.
- Writing or changing `package.json` scripts → read `docs/references/package-scripts.md` first.
- Writing TypeScript → read `docs/references/typescript-code-style.md` first.
- Writing C# → read `docs/references/csharp-code-style.md` first.
- Writing Cypress tests → read `docs/references/cypress-tests.md` first.
- Writing Playwright tests → read `docs/references/playwright-tests.md` first.
- Writing or running Maestro E2E flows, or diagnosing a failed run → read `docs/references/maestro-e2e.md` first.
- Writing JSX with shadcn components → read `docs/references/shadcn.md` first.
- Writing or changing a GitHub Actions workflow or action → read `docs/references/github-actions.md` first.
- Adding or changing an API endpoint → read `docs/references/api-endpoints.md` first.
- Starting a feature, by plain request or by `/grill-with-docs`, or writing its issues and plan → read `docs/references/feature-start-issue-tracker.md` first.
- Exploring code or naming a domain concept → read `docs/agents/domain.md` first.
