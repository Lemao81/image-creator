# Session setup

Run the checks for this session's kind before its first tool run; when a check fails, finish the setup it points to before any other tool runs.

- Cloud session (`CLAUDE_CODE_REMOTE=true`) → read `docs/references/cloud-session.md`.
- Local sandbox (`SANDBOX_NAME` set, or `SANDBOX_VM_ID` in one created before sbx v0.39):
    - Tools run from its own Linux `node_modules`, bind-mounted over the repo's shared one. Check `mountpoint -q node_modules`; when it fails, set the sandbox up per `docs/references/sandbox-node-modules.md`. Run pnpm only on the mounted `node_modules`.
    - Check that `jq -r .statusLine.command ~/.claude/settings.json` names `~/.claude/statusline.sh`; when it does not, set up the status line per `docs/references/sandbox-status-line.md`.
    - In an Expo project (`expo` in `package.json` dependencies), check `[ -x "$ANDROID_HOME/cmdline-tools/latest/bin/android" ]`; when it fails, install the Android SDK per `docs/references/sandbox-android-sdk.md`.
    - Leave `electron` and `electron-forge` to the host.

Done when every check for this session's kind passes.
