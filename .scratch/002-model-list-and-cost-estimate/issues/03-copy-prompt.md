# 03: Copy Prompt

**What to build:** A copy icon button in the Prompt field's label row puts the exact Prompt text on the system clipboard, shows a check mark with "Copied" for about two seconds, and is disabled while the Prompt is empty. See the spec's Copying the Prompt stories (31–34) and the Copy Prompt decision.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Clicking the copy button puts the Prompt text, untrimmed, on the system clipboard.
- [ ] After a copy, the button shows a check mark and "Copied" for about two seconds.
- [ ] The button is disabled while the Prompt is empty.
- [ ] The copy works in the packaged app; if the renderer's clipboard access fails there, it goes through the bridge to Electron's clipboard.
- [ ] End-to-end tests read the clipboard from the app's main process after a copy and check the disabled state for an empty Prompt.

## Steps

1. Copy the Prompt to the clipboard from a button in the Prompt field's label row, with end-to-end tests.
