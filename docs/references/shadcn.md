# shadcn/ui

- Before any JSX work with shadcn components, read `.claude/skills/shadcn/SKILL.md`. Run its `npx shadcn@latest` commands as `pnpm exec shadcn`; where it contradicts this file, follow this file.
- Components come from the shadcn CLI, never hand-written. Add or update them with `pnpm exec shadcn add <components>`, with `--overwrite` for updates, naming any local edits it discards, since formatting makes `--diff` useless. The local edits are the commits `git log -- <file>` lists after the one that added or last updated the component. Who runs it depends on the environment:
    - Cloud session → run it yourself. It prompts for each existing file it would also write; answer `n` to keep the local version.
    - Local sandbox → give the user the command and wait until they have run it. Read-only CLI calls (`docs`, `search`, `view`, `--dry-run`) run here.
- Then format the files and stage them by explicit path.
