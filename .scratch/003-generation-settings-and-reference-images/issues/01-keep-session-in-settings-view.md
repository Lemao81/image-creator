# 01: Keep the session when visiting the settings view

**What to build:** Opening the settings view and coming back keeps the Prompt, the Candidate history and the shown Candidate. A running Generation carries on meanwhile: its Candidate or error is waiting in the main view on return, or, if it is still running, its elapsed time and Cancel button are. Today all of this is discarded, including the paid result of a running Generation. See the spec's settings view stories (51, 53–58) and the Session state decision.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] The Prompt is unchanged after opening the settings view and going back.
- [x] The Candidate history and the shown Candidate, also when it is not the newest, are unchanged after opening the settings view and going back.
- [ ] A Generation that finishes while the settings view is open adds its Candidate, which is shown on return.
- [ ] A Generation that fails while the settings view is open shows its error on return.
- [ ] A Generation still running on return shows the elapsed time since its start and can be cancelled.
- [ ] A running Generation keeps the model it started with when another model is saved meanwhile; the next Generation uses the saved one.
- [x] Arrow keys pressed in the settings view leave the shown Candidate unchanged.
- [x] The Prompt and the Candidate history still end with the app.
- [ ] End-to-end tests cover each of the behaviours above that a visit to the settings view affects.

## Steps

1. Keep the Prompt, the Candidate history and the shown Candidate when visiting the settings view, with end-to-end tests.
2. Carry a running Generation and its error across a visit to the settings view, with end-to-end tests.
