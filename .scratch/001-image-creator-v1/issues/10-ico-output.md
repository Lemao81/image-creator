# 10: ICO output

**What to build:** The user chooses ICO as Output format to create an app icon. The size is kept square and at most 256, and Accept writes a multi-resolution `.ico` containing every standard size (16, 32, 48, 256) up to the Output size plus the Output size itself.

**Blocked by:** 09 JPEG, WebP and transparent background.

**Status:** resolved

- [x] ICO is offered in the Output format dropdown.
- [x] With ICO, the size is at most 256 and the height stays locked to the width.
- [x] Accept writes an `.ico` containing the standard sizes up to the Output size plus the Output size.
- [x] End-to-end tests cover the size constraints and parse the written `.ico` to check the contained sizes.

## Steps

1. Add ICO to the Output format dropdown with the size constraints, with end-to-end tests.
2. Write multi-resolution ICO files on Accept, with end-to-end tests.

## Decisions

- When switching to ICO with a width above 256, the width and height are clamped to 256 automatically. Typing a value above 256 while ICO is selected shows the usual field error with 256 as the maximum.
- The `.ico` is written by our own code in the main process, without an ICO package: it packs the PNGs sharp produces for each size behind the ICO header and directory. The available packages are unmaintained, untyped or bring unwanted dependencies, and a PNG-based ICO needs only a 6-byte header and a 16-byte entry per size.
