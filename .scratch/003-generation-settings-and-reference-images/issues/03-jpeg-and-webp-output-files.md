# 03: Better JPEG and WebP Output files

**What to build:** JPEG and WebP Output files are written at quality 90 instead of the encoder's default of 80, which removes visible banding and edge halos. A Lossless checkbox after the Output format, enabled only for WebP and remembered across restarts, writes a WebP file that is pixel-identical to the cropped and resized Candidate. See the spec's Output file stories (40–50) and the Settings row, Encoding JPEG and WebP, Lossless and Remembered settings decisions.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] A JPEG Output file is written at quality 90, still flattened onto white.
- [x] A WebP Output file is written at quality 90 with smart chroma subsampling when Lossless is unticked.
- [x] The Lossless checkbox stands right after Output format, and is unticked on a fresh install and when the settings file has no Lossless choice.
- [x] With Lossless ticked, a WebP Output file has exactly the pixels of the cropped and resized Candidate, transparency included.
- [x] For PNG, JPEG and ICO the checkbox is disabled but keeps its tick, the tick does not affect the Output file, and it is enabled again on return to WebP.
- [x] The choice is saved right away and restored after a relaunch.
- [x] The same Candidate can be accepted once lossless and once not.
- [x] PNG and ICO Output files are unchanged.
- [x] End-to-end tests compare JPEG and WebP Output files byte for byte with the served fixture encoded with the spec's settings, compare the pixels of lossless WebP files with the opaque and the transparent fixture, and cover the checkbox state per Output format and after a relaunch.

## Steps

1. Write JPEG and WebP Output files at quality 90, with end-to-end tests.
2. Add the Lossless checkbox for WebP Output files and remember it, with end-to-end tests.
3. Pass the inputs of an Accept as one request object.
