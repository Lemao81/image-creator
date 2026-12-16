# 08: Output size

**What to build:** The user picks the Output size with two editable combo boxes (presets or typed values); changing the width copies it into the height, which can then be adjusted independently. The API is asked for the configured model's supported size with the closest aspect ratio, the preview shows the Candidate centre-cropped to the Output size's aspect ratio, and Accept writes a file of exactly the Output size (ADR 0002). A warning appears when the Output file would be upscaled. The last Output size is remembered.

**Blocked by:** 03 Generate and Accept tracer bullet.

**Status:** resolved

- [x] Width and height offer presets 16, 32, 48, 64, 128, 256, 512, 768, 1024, 1536, 2048 and accept typed integers 1–4096; invalid input is flagged and blocks Accept.
- [x] Changing the width always sets the height to the same value.
- [x] The generation size is the configured model's supported size with the closest aspect ratio; unknown models use 1024×1024. Replaced in issue 11: the size table is gone, and gpt-image-2.6 models get the smallest size within their size rules that covers the Output size.
- [x] The preview shows the shown Candidate centre-cropped to the Output size's aspect ratio and updates live when the size changes.
- [x] A warning is shown when the Output size exceeds the Candidate's pixel size.
- [x] Accept writes a PNG with exactly the Output size, centre-cropped and resized.
- [x] The last Output size is restored after relaunch.
- [x] End-to-end tests cover the width-to-height coupling, validation, the generation size received by the fake API for known and unknown models, the Output file's dimensions, the upscaling warning and the restored size.

## Steps

1. Add the width and height combo boxes with validation, coupling and persistence, with end-to-end tests.
2. Choose the generation size from the model size table, with end-to-end tests.
3. 📦 Add the image library and crop and resize the Output file on Accept, with end-to-end tests.
4. Add the live crop preview and the upscaling warning, with end-to-end tests.

## Decisions

- Image library: `sharp`, unpacked from the asar archive when packaging.
- Initial size table: gpt-image-1 and gpt-image-1-mini (1024×1024, 1536×1024, 1024×1536), dall-e-3 (1024×1024, 1792×1024, 1024×1792), dall-e-2 (256×256, 512×512, 1024×1024).
