---
name: my
description: "Run one of the user's shortcut commands: idea, answers, moveon."
disable-model-invocation: true
argument-hint: "(idea|i): <text> | answers [<part>] | moveon"
---

The user typed `/my $ARGUMENTS`. Match its first word to one command below and run it; that command is the whole task.

- `idea: <text>` or `i: <text>` → append the idea to `IDEAS.md` in the repo root as one unticked checkbox (`- [ ] YYYY-MM-DD: <idea>`), which is ticked once the idea is recorded as an issue. Reword `<text>` when you understand the idea and have a clearer wording that keeps its full meaning; otherwise add it as is. Confirm in one line that quotes the entry.
- `answers [<part>]` → append your last response before this command, or only the `<part>` of it the command names, as Markdown, to `ANSWERS.md` in the repo root. Start the entry with a heading line holding the current timestamp and a short title naming what the entry is about (`## YYYY-MM-DD HH:MM — <title>`).
- `moveon` → move on with the plan per `docs/references/move-on-with-the-plan.md`.

When no command matches, list the commands above and stop.
