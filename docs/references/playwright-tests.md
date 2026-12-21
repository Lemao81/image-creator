# Playwright Tests

- Put specs in `tests/e2e/specs/`, one file per app area named after it (`checkout.spec.ts`), and helper modules (`checkout-helpers.ts`) in `tests/e2e/helpers/`. The suite's global setup, its test fixtures (`fixtures.ts`) and its fakes of outside services sit directly in `tests/e2e/`. Test code outside `src/` lives under `tests/`, one folder per suite.
- Give the suite an environment of its own: global setup starts the services the app needs and a dev server on a dedicated port, teardown removes them. A run leaves the developer's dev data and dev server untouched.
- When the suite extends `test`, every spec imports it from the fixtures file, so auto fixtures and overrides like `page` apply.
- For a server-rendered app, the `page` fixture waits for hydration after every `goto` and `reload`, through route chunks that load after the root (`waitForLoadState('networkidle')`). A click that changes nothing, its trigger `[active]` in the error context, is a hydration race: fix the fixture's wait and keep the spec.
- When an element has no accessible name, add a `data-testid` to the production component and use `getByTestId`; that is the only production change a test may bring. When new UI makes an existing locator ambiguous, narrow the locator (`exact: true`).
- Title each `test()` as a short action→result sentence of a few words (`'apply coupon lowers total'`).
- Act through the page, and reload to prove a change survives. Assert what the app shows through the page, and what it saves or hands to the outside where it lands whenever the test can reach that place: a request on the fake of the service it went to, a file on disk, the app's own settings file. Network stubs stay out of the test body.
- When the page shows no saved state after a change (auto-save, optimistic update), wait until the saved state shows where it lands; when the test cannot reach that place, wait for an element rendered from server data, or run `page.reload()` inside `expect(async () => …).toPass()` until the saved state shows. Name a locator a test waits on for what it proves (`savedTitle`).
- Assign a locator a test hands on (to a helper or as an argument) to a named variable on a line of its own, `.last()` and the like included; chain a locator straight into an action such as `click`.
- Arrange preconditions the UI can't create, or would make slow, with the project's data factories run against the suite's database.
- Take each incidental value (one the test needs but doesn't check, such as a model name or an API key) from one shared constant beside the fake or fixture that serves it, so changing it is a one-line edit; a test writes a value literally only when it checks that value.
- Tests run serially on one worker against one database, emptied before each test.
- Commit file fixtures under `tests/e2e/files/`, apart from the test fixtures, reusing the project's existing sample or seed files where one fits.
- Keep the trace of every failing test (`trace: 'retain-on-failure'`).
- Report every server error a run prints, a passing run's included: read the result at the end of the output and search the full, unfiltered output for errors.
