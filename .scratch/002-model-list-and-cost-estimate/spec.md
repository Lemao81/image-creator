# Model list, copy Prompt and Cost estimate

Status: ready-for-agent

## Problem Statement

The Model field in the settings view offers two model names that are built into the app. When OpenAI releases a new image model, or the user works with a gateway that names models differently, the user has to remember and type the name each time they switch, and the offered names go stale until the next app release. Finding out which image models are current means reading OpenAI's documentation, because the API itself does not say which models are the latest ones.

Reusing a Prompt elsewhere, for example in a note, a ticket or another tool, means selecting the text in the Prompt field by hand.

Every Generation costs money, but the app gives no hint how much. The user only learns the cost later from the provider's billing page, which reports daily totals and cannot be tied to a single Candidate, so they cannot judge whether a model, size or Prompt style is worth its price.

## Solution

The settings view gets a Model list: the user's own list of model names, each with an optional note, that the Model field offers to pick from instead of the built-in names. It starts with the two current models, and the user can add and remove entries. A "Fetch latest models" button asks the configured image API which models it offers, keeps only the Latest models, adds those not yet in the list and reports how many were added.

The Prompt field gets a copy button that copies the Prompt to the clipboard.

Every Candidate shows a Cost estimate in its caption: the approximate US-dollar cost of its Generation, worked out from the token usage the image API reports and the Model prices built into the app. Hovering shows the breakdown and the date the prices were last checked. When no estimate is possible, the caption says so and why.

## User Stories

### Model list

1. As a user, I want a Model list in the settings view, so that I decide which model names the Model field offers.
2. As a user, I want the Model field to offer the Model list's entries, so that I pick a model instead of typing its name.
3. As a user, I want to still type any model name into the Model field, so that models missing from the Model list, such as gateway-specific ones, stay usable.
4. As a user, I want each Model list entry to have an optional note, so that I remember what each model is good for.
5. As a user, I want the Model field to show each entry's note in parentheses after its name, so that I can choose between models at a glance.
6. As a user, I want choosing an entry to fill in only the model name, so that the note never ends up in the request to the image API.
7. As a user, I want to add a model name with an optional note, so that a new model becomes available for picking.
8. As a user, I want added entries to appear at the end of the Model list, so that the order I built up stays stable.
9. As a user, I want adding a name that is already in the Model list to be rejected with a hint, so that the list never holds duplicates.
10. As a user, I want surrounding spaces ignored when I add a name, so that a stray space does not create a second entry for the same model.
11. As a user, I want to remove any entry from the Model list, so that models I no longer use stop cluttering the Model field.
12. As a user, I want to be able to empty the Model list completely, so that the Model field offers nothing when I only ever type names.
13. As a user, I want every change to the Model list saved right away, so that I do not lose it by leaving the settings view without pressing Save.
14. As a user, I want removing an entry to leave the chosen model unchanged, so that cleaning up the Model list never switches the model my Generations use.
15. As a user, I want my Model list restored when I restart the app, so that I build it only once.
16. As a new or upgrading user, I want the Model list to start with gpt-image-2.6-flare (fast iteration) and gpt-image-2.6-sunburst (detailed work), so that the Model field offers the same choices as before.
17. As a user who removed the starting entries, I want them to stay removed after a restart, so that the app respects my list.

### Fetching Latest models

18. As a user, I want a "Fetch latest models" button next to the Model list, so that I can bring the list up to date without reading OpenAI's documentation.
19. As a user, I want the fetch to use the base URL and API key currently in the form, falling back to the stored API key, so that it works like Test connection, before I save.
20. As a user, I want the fetch to keep only image models, so that text, audio and embedding models never land in the Model list.
21. As a user, I want the fetch to skip dated snapshots, so that the Model list holds the model names that always point at the current version.
22. As a user, I want the fetch to skip models with an announced shutdown, so that I do not add models that are about to stop working.
23. As a user, I want the fetch to keep only the newest version on offer, so that older model generations do not crowd the Model list.
24. As a user, I want fetched models that are not yet in the Model list added at its end without a note, so that new models become available for picking.
25. As a user, I want fetched models that are already in the Model list left as they are, so that my notes and order are kept.
26. As a user, I want entries that the fetch does not return kept in the Model list, so that a fetch never removes anything I added.
27. As a user, I want a hint naming how many and which models were added, so that I know what changed.
28. As a user, I want a hint saying no new models were found when nothing was added, so that I know the fetch worked and my list is up to date.
29. As a user, I want a failed fetch to show the API's error message, so that I can tell a wrong URL from a wrong key.
30. As a user of the Fake Provider, I want the fetch to return a fixed set of models, so that I can try the Model list without a real API.

### Copying the Prompt

31. As a user, I want a copy button in the Prompt field's label row, so that I can copy the Prompt without selecting its text.
32. As a user, I want the copy button to put the exact Prompt text on the clipboard, so that I can paste it elsewhere unchanged.
33. As a user, I want the copy button to briefly show a check mark and "Copied", so that I know the copy worked.
34. As a user, I want the copy button disabled while the Prompt is empty, so that I cannot copy nothing by accident.

### Cost estimate

35. As a user, I want each Candidate's caption to show a Cost estimate such as "≈ $0.042", so that I know roughly what its Generation cost.
36. As a user, I want the Cost estimate rounded to three decimal places, so that it is readable and still tells small amounts apart.
37. As a user, I want amounts below a tenth of a cent shown as "< $0.001", so that a tiny cost never reads as free.
38. As a user, I want to hover over the Cost estimate to see its breakdown into text input, image input and image output tokens, each with its price, so that I understand where the cost comes from.
39. As a user, I want the breakdown to show the date the Model prices were last checked, so that I can judge how current the estimate is.
40. As a user, I want the Cost estimate to use the model the Generation was sent with, so that a later change of the model in the settings does not alter it.
41. As a user browsing the Candidate history, I want every Candidate to keep its own Cost estimate, so that I can compare what different attempts cost.
42. As a user, I want "No cost estimate" with the reason "no token usage reported" when the image API sends no token usage, so that I know why the estimate is missing.
43. As a user, I want "No cost estimate" with the reason "no prices for <model>" when the app has no Model prices for the model, so that I know an unknown model is the cause.
44. As a user, I want cancelled and failed Generations to show no Cost estimate, so that only Candidates carry one.
45. As a user of the Fake Provider, I want Candidates to show a Cost estimate from fixed token usage, so that I can see the estimate without a real API.

## Implementation Decisions

- **Model list storage**: the Model list is a new entry in the app's settings file, next to the Provider settings and not part of them. An entry holds a model name and an optional note. When the settings file has no Model list, loading returns the two starting entries; once a Model list is stored, it is returned as stored, even when empty. Every add, remove and fetch writes the whole list through the existing serialised settings update.
- **Starting entries**: the built-in model presets become the starting Model list, with their notes "fast iteration" for gpt-image-2.6-flare and "detailed work" for gpt-image-2.6-sunburst, in that order. The Model field no longer reads the presets directly.
- **Model list rules**: names are trimmed and compared exactly; adding a name already in the list is refused with a hint and changes nothing. The note is trimmed and left out when empty. Removing an entry is by name. The main process enforces these rules, and the renderer shows the resulting list.
- **Preload bridge**: new operations to load the Model list, add an entry, remove an entry and fetch Latest models. Add, remove and fetch return the updated list, and fetch also returns the names it added. Fetch takes the same Provider settings update that Test connection takes, so unsaved base URL and API key are used and an empty API key falls back to the stored one.
- **Provider interface**: the provider gains an operation that lists the models the image API offers, returning each model's ID and its shutdown date when given. The OpenAI-compatible provider reads them from the models endpoint, the same endpoint Test connection calls. The Fake Provider returns a fixed list that includes Latest and non-Latest models.
- **Latest model rule**: a pure helper takes the listed models and returns the Latest models, in this order of filters: keep IDs starting with `gpt-image-`; drop IDs ending in a date suffix of the form `-YYYY-MM-DD`; drop models with a shutdown date; keep only models whose version, the dotted number after `gpt-image-`, equals the highest version left, compared numerically part by part (2.6 beats 2.5 beats 2). An empty input or no match yields an empty result. The rule is an approximation: OpenAI's models endpoint returns only `id`, `created`, `object`, `owned_by` and `shutdown_date`, and the "Latest" badge exists only on OpenAI's documentation pages.
- **Fetch merge**: Latest models not yet in the Model list are appended in the order the image API listed them, without a note; names already in the list and list entries missing from the fetch stay unchanged. The settings view shows "Added N models: name, name" or "No new models found" as a status line, and a failed fetch as an error alert in the style of "Connection failed".
- **Copy Prompt**: an icon button in the Prompt field's label row copies the Prompt text as is, without trimming, to the system clipboard. It is disabled when the Prompt is empty, and shows a check mark with "Copied" for about two seconds after a copy. The copy happens in the renderer; it involves no IPC unless the renderer's clipboard access fails in the packaged app, in which case it goes through a bridge operation backed by Electron's clipboard.
- **Token usage**: the OpenAI-compatible provider reads `usage` from the image generation response: input tokens split into text and image tokens, and output tokens. When `usage` or its input-token split is absent, the Generation has no token usage. A missing split with a present total input count counts as no token usage, so the app never guesses which price applies.
- **Model prices**: a built-in table keyed by model name, each entry holding the prices per million tokens for text input, image input and image output, plus one date the table was last checked. It starts with gpt-image-2.6-sunburst and gpt-image-2.6-flare at $5 text input, $8 image input and $30 image output per million tokens, checked 2026-12-01 against OpenAI's pricing page.
- **Cost estimate computation**: a pure helper takes the model name and the token usage and returns either an estimate (the total in US dollars, and per token kind the token count, price and amount, plus the price date) or the reason there is none: no token usage, or no Model prices for the model. The total is the sum of tokens × price per million / 1,000,000 over the three token kinds. It runs in the main process when a Generation finishes, using the model the Generation was sent with.
- **Candidate**: the Candidate gains its Cost estimate, or the reason it has none, next to its image and Prompt. Like the image (ADR 0002), it is fixed at Generation time and never recomputed. The generation result carries it to the renderer, and the Candidate history keeps it in memory only.
- **Cost estimate display**: the Candidate caption shows "≈ $X.XXX" in US dollars with three decimals, or "< $0.001" when the total is greater than zero but below $0.0005; a total of exactly zero shows "≈ $0.000". A tooltip shows the three token kinds with tokens, price per million and amount, and "Prices as of <date>". Without an estimate the caption shows a muted "No cost estimate (no token usage reported)" or "No cost estimate (no prices for <model>)".
- **Fake Provider usage**: the Fake Provider reports fixed token usage for every Generation and its model name as gpt-image-2.6-flare for pricing, so its Candidates show a Cost estimate.

## Testing Decisions

- **Main seam: the running app.** As in v1, behaviour is tested end to end by driving the packaged Electron app with Playwright, against the local fake image API started by the tests, with a fresh user-data folder per test. The fake image API is extended:
  - Its models endpoint serves a list that tests can replace. The default mixes Latest models (the two gpt-image-2.6 names), a dated snapshot of one of them, a model with a shutdown date, the older gpt-image-2.5 pair and non-image models.
  - Its image generation responses include a `usage` object by default, with a switch to leave it out, as some gateways do.
- **A good end-to-end test checks only observable behaviour**: what the settings view and the Model field show, what survives a relaunch, what the fake API received, what lands on the system clipboard (read from the app's main process through Playwright), and what the Candidate caption and its tooltip show. Tests never reach into component state, IPC messages or internal modules.
- **Covered through the main seam**: the starting Model list for a fresh install; add with and without a note, duplicate rejection and remove; persistence across a relaunch, including an emptied list; the Model field offering the list's entries with their notes and saving the bare name; fetch adding only Latest models, keeping existing entries and notes, the "Added N models" and "No new models found" hints, the error alert on a failed fetch, and use of the unsaved form values; Copy Prompt putting the Prompt on the clipboard and being disabled when empty; the Cost estimate in the caption and its tooltip for a Generation with usage; "No cost estimate" for a response without usage and for a model without Model prices; each Candidate in the history keeping its own estimate; the Fake Provider's fetch and Cost estimate.
- **Second seam: pure main-process helpers.** The Latest model rule and the Cost estimate computation get Vitest unit tests next to them, like the generation size and ICO helpers. The Latest model tests cover snapshots, shutdown dates, numeric version comparison (2.6, 2.5, 2, and a two-digit part such as 2.10), non-image IDs and an empty result. The Cost estimate tests cover the token × price sum, a model without Model prices and missing usage. The display rounding, including the "< $0.001" boundary, is covered by a unit test if it lands in a pure helper, otherwise end to end.
- **Prior art**: the existing end-to-end specs for Provider settings and Test connection (settings view, relaunch, unsaved form values, error alerts), the Candidate history spec (captions across Candidates), the Fake Provider spec, and the generation size helper unit tests.

## Out of Scope

- Reading the "Latest" badge from OpenAI's documentation pages, or any other source than the configured image API's models endpoint.
- Renaming, reordering or editing the note of a Model list entry; restoring the starting entries with a button.
- Removing Model list entries that the image API no longer offers.
- Per-model generation size rules for models added to the Model list; unknown models keep the 1024×1024 fallback.
- Editing Model prices in the app, or fetching them from the provider.
- The actual billed cost, from the organisation Costs API or elsewhere; it needs an admin key and only reports daily totals.
- A running total of Cost estimates across the Candidate history or across sessions.
- Cost estimates for cancelled or failed Generations, even when the provider bills them.
- Currencies other than US dollars.
- A copy button on the Candidate caption's Prompt.

## Further Notes

- Terms follow `GLOSSARY.md`; this feature adds Model list, Latest model, Model prices and Cost estimate.
- Respects ADR 0001: the models are listed through the OpenAI-compatible protocol's models endpoint, behind the provider interface. Respects ADR 0002: the Cost estimate, like the image, is fixed on the Candidate at Generation time.
- Sources, read 2026-12-16: OpenAI's List models reference names the model object's fields as `id`, `created`, `object`, `owned_by` and `shutdown_date`, with no "latest" or capability field; the gpt-image-2.6-flare model page carries the "Latest" badge; the deprecations page lists gpt-image-2 (shutdown Feb 10, 2027), gpt-image-1.5, gpt-image-1-mini and chatgpt-image-latest (shutdown Dec 1, 2026) and gpt-image-1 (shutdown Oct 23, 2026).
- Price sources: OpenAI's pricing page as of 2026-12-01 lists $5 text input, $8 image input and $30 image output per million tokens for both gpt-image-2.6 models. The image generation response carries `usage` with `input_tokens`, an `input_tokens_details` split into `text_tokens` and `image_tokens`, and `output_tokens`, but no dollar amount.
- Model prices change over time; updating them, and their date, is a code change shipped with an app release.
- In this sandbox `node_modules` comes from Windows, so the end-to-end tests run on the host; the Vitest unit tests run here and in the pre-commit hook.
