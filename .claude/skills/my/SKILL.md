---
name: my
description: "Run one of the user's shortcut commands: idea, answers, moveon, retro, clear."
disable-model-invocation: true
argument-hint: "(idea|i): <text> | answers [<part>] | moveon | retro | clear"
---

The user typed `/my $ARGUMENTS`. Match its first word to one command below and run it; that command is the whole task.

- `idea: <text>` or `i: <text>` → append the idea to `IDEAS.md` in the repo root as one unticked checkbox (`- [ ] YYYY-MM-DD: <idea>`), which is ticked once the idea is recorded as an issue. Reword `<text>` when you understand the idea and have a clearer wording that keeps its full meaning; otherwise add it as is. Confirm in one line that quotes the entry.
- `answers [<part>]` → append your last response before this command, or only the `<part>` of it the command names, as Markdown, to `ANSWERS.md` in the repo root. Start the entry with a heading line holding the current timestamp and a short title naming what the entry is about (`## YYYY-MM-DD HH:MM — <title>`).
- `moveon` → move on with the plan per `docs/references/move-on-with-the-plan.md`.
- `retro` → read `.claude/skills/retro/SKILL.md` and follow it as if the user had typed `/retro everything since the previous /retro in this project's session logs (or since the first session, if there was none), across /clear and compaction, including sessions without plan steps. Start from what went sideways: check failures, my corrections, workarounds, claims later proven wrong. Trace each to the missing pointer, check, standard or information access that would have prevented it, and verify each root cause against the logs or the code before writing it down. Merge recurring findings. Treat every finding already in RETRO.md as dismissed: leave it out of the new text entirely. Append the result to RETRO.md in the repo root, below any text already in it.`
- `clear` → in the repo root, empty `REVIEW.md` and cut `RETRO.md` down to the findings I dismissed: the heading `# Dismissed findings` and one bullet per finding (`- <finding>: <what happened and what was suggested, in one sentence>`), bullets from earlier clears included. Remove everything else from it. Then run `git tag -f reviewed`.

When no command matches, list the commands above and stop.
