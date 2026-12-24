# Maestro E2E tests

Flows live in `.maestro/`: one flow per top-level file, shared steps in `.maestro/subflows/`. The sandbox has no device, so the user runs them on the Windows host.

## Handing a run to the user

Both need Metro running: `pnpm android:start:dev`.

- All flows: `pnpm test:e2e`. The script clears `maestro-output/` first.
- One flow: delete `maestro-output/` yourself, then hand over `maestro test .maestro/<flow>.yaml --debug-output maestro-output --flatten-debug-output`.

## Diagnosing a reported failure

When the user reports a failed flow, read its evidence in `maestro-output/<flow>/` before naming a cause. Done when, for every failed flow of the run, the screenshot, the screen hierarchy or a log line shows the cause.

1. **Find the failed steps** in each flow's `commands.json`, which holds every command with its `metadata.status` (`COMPLETED`, `FAILED`, `SKIPPED`) and `metadata.error.message`:
   ```sh
   node -e 'for (const f of process.argv.slice(1)) { console.log("==", f); for (const x of JSON.parse(require("fs").readFileSync(f, "utf8"))) { const k = Object.keys(x.command)[0]; console.log(k, JSON.stringify(x.command[k]).slice(0, 120), "=>", x.metadata?.status, x.metadata?.error?.message ?? "") } }' maestro-output/*/commands.json
   ```
2. **See the screen** at the failed step: `screenshots/step-<n>-*.png` and `screen-hierarchy/step-<n>-*.json` (every element's text, resource id and bounds). Maestro saves both only for the failed step.
3. **Check the logs** when the screen gives no answer: `logs/device-logcat.txt` for crashes and JS errors, `logs/maestro.log` for Maestro's own steps.
