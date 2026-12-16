# 02: Fetch Latest models

**What to build:** A "Fetch latest models" button next to the Model list asks the image API at the base URL and API key currently in the settings form (falling back to the stored API key, like Test connection) which models it offers, keeps only the Latest models, and appends those not yet in the Model list without a note. A hint names how many and which models were added, or says no new models were found; a failed fetch shows the API's error message. With the Fake Provider the fetch returns a fixed set of models. See the spec's Fetching Latest models stories (18–30) and the Provider interface, Latest model rule and Fetch merge decisions.

**Blocked by:** 01 Model list

**Status:** ready-for-agent

- [ ] The provider lists the models the image API offers, with each model's ID and its shutdown date when given, from the models endpoint.
- [ ] The Latest model rule keeps IDs starting with `gpt-image-`, drops IDs ending in `-YYYY-MM-DD`, drops models with a shutdown date, and keeps only the highest version, compared numerically part by part.
- [ ] Latest models not in the Model list are appended in the API's order without a note; existing entries, their notes and order, and entries the fetch did not return stay unchanged.
- [ ] The settings view shows "Added N models: name, name" or "No new models found", and an error alert with the API's message when the fetch fails.
- [ ] The fetch uses the unsaved base URL and API key from the form, and the stored API key when the API key field is empty.
- [ ] With the Fake Provider, the fetch returns a fixed listing that includes Latest and non-Latest models.
- [ ] Vitest unit tests cover the Latest model rule: snapshots, shutdown dates, version comparison (2.6, 2.5, 2, 2.10), non-image IDs and an empty result.
- [ ] End-to-end tests cover the added models and hint against a mixed listing from the fake image API, "No new models found", kept notes and entries, a failed fetch, unsaved form values, and the Fake Provider's fetch.

## Steps

1. Pick the Latest models from a model listing, with unit tests.
2. Fetch Latest models into the Model list from the settings view, with end-to-end tests.
3. Return a fixed model listing from the Fake Provider, with an end-to-end test.
