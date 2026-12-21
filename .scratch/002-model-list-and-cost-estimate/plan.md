# Plan: Model list, copy Prompt and Cost estimate

## [01 Model list](issues/01-model-list.md)

- [x] 1.1 Store the Model list with its starting entries and offer it in the Model field and the settings view, with end-to-end tests
- [x] 1.2 Add and remove Model list entries in the settings view, saved right away, with end-to-end tests
- [x] 1.3 Name the locators the Model list end-to-end tests hand to a helper, and take their incidental settings from a shared constant

## [02 Fetch Latest models](issues/02-fetch-latest-models.md)

- [x] 2.1 Pick the Latest models from a model listing, with unit tests
- [x] 2.2 Fetch Latest models into the Model list from the settings view, with end-to-end tests
- [x] 2.3 Return a fixed model listing from the Fake Provider, with an end-to-end test

## [03 Copy Prompt](issues/03-copy-prompt.md)

- [x] 3.1 Copy the Prompt to the clipboard from a button in the Prompt field's label row, with end-to-end tests

## [04 Cost estimate](issues/04-cost-estimate.md)

- [x] 4.1 Compute the Cost estimate from token usage and Model prices, with unit tests
- [x] 4.2 Show the Cost estimate in the Candidate caption for Generations that report token usage, with end-to-end tests
- [x] 4.3 Show the Cost estimate's breakdown and price date in a tooltip, with end-to-end tests
- [x] 4.4 Show "No cost estimate" with its reason, with end-to-end tests
- [x] 4.5 Report fixed token usage from the Fake Provider, with an end-to-end test
