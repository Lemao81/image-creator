# 04: Cost estimate

**What to build:** Every Candidate's caption shows a Cost estimate such as "≈ $0.042": the approximate US-dollar cost of its Generation, from the token usage the image API reports and the Model prices built into the app. Hovering shows the token × price breakdown and the date the prices were last checked. Without token usage or without Model prices for the model, the caption shows "No cost estimate" with the reason. The Fake Provider reports fixed token usage, so its Candidates show an estimate too. See the spec's Cost estimate stories (35–45) and the Token usage, Model prices, Cost estimate computation, Candidate, display and Fake Provider usage decisions.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] The provider returns the token usage of a Generation (text input, image input and output tokens) together with the image; a missing `usage` or a missing input-token split counts as no token usage.
- [x] Model prices hold gpt-image-2.6-sunburst and gpt-image-2.6-flare at $5 text input, $8 image input and $30 image output per million tokens, checked 2026-12-01.
- [x] The Cost estimate is computed in the main process when the Generation finishes, with the model it was sent with, and the Candidate keeps it, or the reason it has none, for as long as it is in the Candidate history.
- [x] The caption shows "≈ $X.XXX" with three decimals, "< $0.001" for totals above zero but below $0.0005, and "≈ $0.000" for zero.
- [x] A tooltip on the Cost estimate shows text input, image input and image output tokens, each with its price per million and amount, and "Prices as of 2026-12-01".
- [x] Without token usage the caption shows "No cost estimate (no token usage reported)"; for a model without Model prices it shows "No cost estimate (no prices for <model>)".
- [x] Cancelled and failed Generations add no Candidate and so show no Cost estimate.
- [ ] The Fake Provider reports fixed token usage priced as gpt-image-2.6-flare.
- [x] Vitest unit tests cover the token × price sum, a model without Model prices and missing usage.
- [ ] The fake image API sends `usage` by default with a switch to leave it out; end-to-end tests cover the caption and tooltip, both "No cost estimate" reasons, each Candidate in the history keeping its own estimate, and the Fake Provider's estimate.

## Steps

1. Compute the Cost estimate from token usage and Model prices, with unit tests.
2. Show the Cost estimate in the Candidate caption for Generations that report token usage, with end-to-end tests.
3. Show the Cost estimate's breakdown and price date in a tooltip, with end-to-end tests.
4. Show "No cost estimate" with its reason, with end-to-end tests.
5. Report fixed token usage from the Fake Provider, with an end-to-end test.
