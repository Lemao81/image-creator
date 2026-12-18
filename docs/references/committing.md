# Committing

- Commit directly to main (solo project, no feature branches); a cloud session commits to its session branch instead.
- After a pre-commit hook fails, fix its findings in the code, re-stage and retry the commit.
- When a commit prints that a hook `was ignored because it's not set as executable`, run `chmod +x` on that hook, then `git hook run <hook>` to check the commit it skipped, and report both to the user.
- Reword the last commit with `git commit --amend --only -F -`, only while it is unpushed (`git branch -r --contains HEAD` prints nothing).
- Unstage with `git restore --staged <paths>`.
- After the commit, stop and wait for the user's next instruction.
