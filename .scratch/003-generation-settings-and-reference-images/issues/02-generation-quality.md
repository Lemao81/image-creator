# 02: Generation quality

**What to build:** A Quality field in the main view's settings row lets the user choose the Generation quality: Auto, Low, Medium, High, Extra high or Max. The choice is sent with every Generation, except for Auto, which sends nothing, and is remembered across restarts. See the spec's Generation quality stories (1–8, 10) and the Generation quality, Sending the Generation quality, Remembered settings and Provider interface decisions. Story 9, the Generation quality with Reference images, is covered by issue 04.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The inputs of a Generation travel as one request object from the renderer to the provider, without a change in behaviour.
- [ ] The Quality field offers Auto, Low, Medium, High, Extra high and Max, in this order, for every model, and stands before Transparent background.
- [ ] A fresh install, and an install whose settings file has no Generation quality, starts at Auto.
- [ ] With Auto the request has no `quality`; every other level is sent as `low`, `medium`, `high`, `xhigh` or `max`.
- [ ] The choice is saved right away and restored after a relaunch.
- [ ] When the image API refuses a level, the failed Generation shows the API's message.
- [ ] End-to-end tests cover the offered levels, a request with Auto and with another level, and the relaunch.

## Steps

1. Pass the inputs of a Generation as one request object from the renderer to the provider.
2. Choose the Generation quality in the main view, send it with each Generation and remember it, with end-to-end tests.
