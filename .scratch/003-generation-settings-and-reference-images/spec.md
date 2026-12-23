# Generation quality, Reference images and better Output files

Status: ready-for-agent

## Problem Statement

The user cannot influence how much effort the image API spends on a Generation. The app leaves the choice to the API, so quick drafts may cost as much as final images, and the user has no way to ask for more detail when a result falls short.

A Prompt can only describe things in words. When the user wants "this character, in that setting", they have the images on disk but no way to hand them to the image API, so they describe them at length and still get something different.

Accepted JPEG and WebP files are compressed like web thumbnails. Gradients and flat graphics show banding and halos around edges, although the Output file is a final asset. For WebP, which could store the image without any loss, the app offers no such choice.

Opening the settings view throws away the Prompt and the whole Candidate history, including Candidates the user paid for, and discards the result of a running Generation. Switching the model halfway through a piece of work therefore means losing that work.

## Solution

A Quality field next to the output settings lets the user choose the Generation quality: Auto, Low, Medium, High, Extra high or Max. The app remembers the choice.

Below the Prompt, the user can add Reference images with a file selector. They appear as a numbered list of filenames, so the Prompt can refer to "image 1" or "the second image". Each one can be removed, and one button clears them all. When Reference images are attached, the Generation uses them; without any, it works from the Prompt alone, as before.

JPEG and WebP Output files are written at a higher quality. A Lossless checkbox, available when WebP is the Output format, writes a WebP file that is pixel-identical to the cropped and resized Candidate.

The Prompt, Reference images and Candidate history stay in place when the user visits the settings view, and a running Generation carries on and delivers its Candidate.

## User Stories

### Generation quality

1. As a user, I want to choose the Generation quality in the main view, so that I decide how much effort and money a Generation takes.
2. As a user, I want to choose between Auto, Low, Medium, High, Extra high and Max, so that I can use every level the current image models support.
3. As a user, I want Low for quick drafts, so that trying out Prompts stays cheap.
4. As a user, I want the higher levels for final images, so that I can ask for more detail when a result falls short.
5. As a new or upgrading user, I want the Generation quality to start at Auto, so that Generations behave as before until I change it.
6. As a user, I want my choice restored when I restart the app, so that I set it only once.
7. As a user of a gateway that does not know the setting, I want Auto to send nothing extra, so that my Generations keep working.
8. As a user of a model that does not support the chosen level, I want to see the image API's own error message, so that I know to pick another level.
9. As a user, I want the Generation quality to apply with and without Reference images, so that the setting always means the same.
10. As a user, I want changing the Generation quality to leave existing Candidates and a running Generation as they are, so that it only affects what I generate next.

### Reference images

11. As a user, I want to add Reference images to a Generation, so that I can show the image API what I mean instead of describing it.
12. As a user, I want to pick Reference images with a file selector, so that I can choose files the way I do in other apps.
13. As a user, I want to pick several files at once, so that I attach a set of images in one go.
14. As a user, I want the file selector to offer only PNG, JPEG and WebP files, so that I do not pick files the image API cannot use.
15. As a user, I want cancelling the file selector to change nothing, so that I can back out safely.
16. As a user, I want the attached Reference images shown by filename below the Prompt, so that I see what the next Generation uses.
17. As a user, I want the filenames numbered in the order they are sent, so that my Prompt can refer to "image 1" or "the second image".
18. As a user, I want to see a Reference image's full path when I hover over its filename, so that I can tell files with the same name apart.
19. As a user, I want picking again to add to the attached Reference images, so that I can combine images from different folders.
20. As a user, I want a file that is already attached to be skipped when I pick it again, so that no image is sent twice.
21. As a user, I want to remove a single Reference image, so that one wrong pick does not cost me the whole selection.
22. As a user, I want the remaining Reference images renumbered after a removal, so that the numbers always match what is sent.
23. As a user, I want a clear icon button that removes all Reference images, so that I can go back to working from the Prompt alone.
24. As a user, I want files that are not PNG, JPEG or WebP to be left out, even if I typed their name into the file selector, so that the Generation does not fail because of them.
25. As a user, I want files of 50 MB or more to be left out, so that I do not wait for an upload the image API refuses.
26. As a user, I want at most 16 Reference images attached, so that I stay within what the image API accepts.
27. As a user, I want the files that fit to be attached even when others are left out, so that I do not have to pick them again.
28. As a user, I want a hint naming every file that was left out and why, so that I know what is missing and what to do about it.
29. As a user, I want a Generation with Reference images to use the image API's edit endpoint and one without to use the generation endpoint, so that I never have to choose between them.
30. As a user, I want the Output size, the transparent background and the model to apply to Generations with Reference images too, so that I get the image I asked for.
31. As a user, I want each Generation to read the Reference images from disk afresh, so that changes I make to them in another program are used.
32. As a user, I want a Generation to fail with a message naming the file when a Reference image was moved or deleted, so that I know which one to remove or pick again.
33. As a user, I want the Reference images to stay attached after a Generation, so that I can refine the Prompt against the same images.
34. As a user, I want changing the attached Reference images during a Generation to affect only the next one, so that I can prepare it while I wait.
35. As a user, I want to cancel a Generation with Reference images like any other, so that I am not stuck waiting.
36. As a user, I want "Use this prompt" on a Candidate to leave the attached Reference images as they are, so that I do not lose my selection when I reuse a Prompt.
37. As a user, I want the Reference images forgotten when I close the app, so that every session starts clean, like the Prompt.
38. As a user, I want the Cost estimate to include the Reference images, so that I see what they add to the cost.
39. As a user of the Fake Provider, I want to attach Reference images and see their share in the Cost estimate, so that I can try the feature without a real API.

### Output files

40. As a user, I want JPEG Output files written at quality 90, so that gradients and edges stay clean.
41. As a user, I want WebP Output files written at quality 90 with sharper coloured edges, so that flat graphics and lettering do not blur.
42. As a user, I want a Lossless checkbox, so that I can save a WebP file without any loss.
43. As a user, I want a lossless WebP file to keep the Candidate's transparency, so that I can use it in place of a PNG.
44. As a user, I want the Lossless checkbox greyed out unless WebP is the Output format, so that I see where it applies.
45. As a user, I want the checkbox to keep its tick while it is greyed out, so that my choice is back when I return to WebP.
46. As a user, I want a greyed-out tick to have no effect on PNG, JPEG and ICO files, so that those formats are written as usual.
47. As a new or upgrading user, I want Lossless to start unticked, so that WebP files stay small until I ask for more.
48. As a user, I want my Lossless choice restored when I restart the app, so that I set it only once.
49. As a user, I want to Accept the same Candidate once lossless and once not, so that I can compare the files without generating again.
50. As a user, I want PNG and ICO Output files to stay as they are, so that nothing changes for formats that are already lossless.

### Visiting the settings view

51. As a user, I want my Prompt kept when I open the settings view and come back, so that I do not have to type it again.
52. As a user, I want my Reference images kept when I open the settings view, so that I do not have to pick them again.
53. As a user, I want the Candidate history and the shown Candidate kept when I open the settings view, so that I never lose Candidates I paid for.
54. As a user, I want a running Generation to carry on while I am in the settings view, so that its result is not wasted.
55. As a user, I want the finished Candidate, or the error, waiting in the main view when I come back, so that I miss nothing.
56. As a user, I want a Generation that is still running when I come back to show its elapsed time and the Cancel button, so that I can still stop it.
57. As a user, I want a running Generation to keep the model it started with, so that saving another model only affects the next one.
58. As a user, I want the arrow keys to browse the Candidate history only in the main view, so that the shown Candidate does not change unseen.

### Folder of the Reference images

59. As a user, I want the file selector to open in the folder I last picked Reference images from, including after a restart, so that I do not have to navigate there again.

## Implementation Decisions

- **Settings row**: the fields appear in the order Width, Height, Output format, Lossless, Quality, Transparent background, which keeps the settings for the Output file together and the settings for the Generation together.
- **Generation quality**: the values are `auto`, `low`, `medium`, `high`, `xhigh` and `max`, labelled Auto, Low, Medium, High, Extra high and Max, and the field is labelled "Quality". All levels are offered for every model, because the app cannot know what a custom or gateway model supports; a refusal appears as a failed Generation with the API's message.
- **Sending the Generation quality**: `auto` leaves `quality` out of the request; every other value is sent as `quality`. OpenAI treats a missing value as `auto`, and gateways that do not know the field keep working.
- **Remembered settings**: the Generation quality and the Lossless choice become new entries in the app's settings file, written through the existing serialised settings update, with load and store operations on the preload bridge like the other output settings. A settings file without them yields Auto and unticked, so existing installs need no migration.
- **Choosing the endpoint**: the OpenAI-compatible provider sends a Generation with at least one Reference image to the image edit endpoint and any other to the image generation endpoint. Model, Prompt, count of one, generation size, Generation quality and transparent background follow the same rules on both. Responses and errors are handled the same way, including token usage and images returned by URL.
- **Edit request**: it is sent as multipart form data, with each Reference image as an `image[]` file part carrying its filename and content type, in the order shown. OpenAI's own SDK uses multipart as well, and so does Azure's example, so gateways are more likely to support it than the JSON form; it also avoids the JSON form's 20 MB limit per image.
- **Picking Reference images**: the main process opens the system's file selector, with multiple selection and a filter for PNG, JPEG and WebP. The renderer holds the attached Reference images as an ordered list of file paths, in memory only. The folder of the last picked files is a new entry in the app's settings file, separate from the Save folder, and the file selector opens there; cancelling keeps it.
- **Rules for picked files**: a pure function takes the attached paths and the picked files with their sizes and returns the new list plus the files left out, each with its reason. It goes through the picked files in order:
  1. A path that is already attached is skipped without a hint and does not count towards the limit.
  2. A file whose extension is not `.png`, `.jpg`, `.jpeg` or `.webp`, compared without regard to case, is left out as an unsupported type.
  3. A file of 50 MB (50,000,000 bytes) or more is left out as too large.
  4. A file beyond the 16th Reference image is left out because the limit is reached.
- **Hint for left-out files**: it names each file with its reason, and disappears with the next pick or when the Reference images are cleared.
- **Reading Reference images**: the main process reads the files at the start of every Generation, before calling the provider, and hands the provider their content, filename and content type, which follows from the extension. If a file cannot be read, the Generation fails with a message naming that file, and no request is sent.
- **Provider interface**: the operation that generates an image also receives the Generation quality and the Reference images. As the list of inputs grows, they are passed as one request object instead of further positional arguments, on the bridge as well.
- **Reference images field**: it sits between the Prompt field and the Generate button, with an "Add reference images" button, the clear icon button, and the numbered list of filenames. Each entry has a remove icon button and shows the full path on hover. The clear button and the list appear only when something is attached.
- **Encoding JPEG and WebP**: JPEG is written at quality 90, still flattened onto white. WebP is written at quality 90 with smart chroma subsampling. The library's default of 80 suits web thumbnails, but the Output file is a final asset: 90 reduces banding and edge halos in gradients and flat graphics, at roughly 1.5 to 2 times the file size on typical images, which a desktop app saving single files can afford. ChatGPT also saves WebP at 90. Smart subsampling sharpens coloured edges, which lossy WebP otherwise softens because it stores colour at half resolution.
- **Lossless**: when ticked and the Output format is WebP, Accept writes lossless WebP, and the quality-90 options do not apply. For every other format the choice is ignored. It is read at Accept time, like the Output size and Output format (ADR 0002), so it is not stored on the Candidate. JPEG has no usable lossless mode, and PNG and ICO are already lossless.
- **Session state**: the Prompt, Reference images, hint for left-out files, Candidate history with its shown position, running Generation with its start time, and last error outlive the main view, so switching to the settings view and back keeps them. They still end with the app. The arrow keys browse the Candidate history only while the main view is shown.
- **Candidate**: it still remembers only its Prompt and Cost estimate. "Use this prompt" changes the Prompt only.
- **Fake Provider**: it accepts the Generation quality and Reference images without using them to choose an image, and reports a fixed number of image input tokens per Reference image, so the Cost estimate changes visibly. Its Cost estimate without Reference images stays the same.

## Testing Decisions

- **A good test checks only observable behaviour**: what the main view shows, what survives a relaunch or a visit to the settings view, what the fake image API received, and the Output file on disk. Tests never reach into component state, IPC messages or internal modules.
- **Main seam: the running app.** As before, the packaged Electron app is driven with Playwright against the local fake image API, with a fresh user-data folder per test. Two extensions are needed:
  - The fake image API also answers the image edit endpoint. It records which endpoint was called, the text fields, and the uploaded files with name, content type, content and order. Node's own form-data parsing is enough, so no package is added. Holding, failing, usage and image switches work for both endpoints.
  - A stub for the system's file selector, modelled on the existing stub for the Save dialog, returns chosen paths or a cancellation and records the options it was given.
- **Covered through the main seam**:
  - Generation quality: `quality` is absent for Auto and sent for another level, on both endpoints; the choice survives a relaunch; an API refusal is shown.
  - Reference images: the endpoint with and without them; content, names and order of the uploaded files; size, transparent background and model on the edit endpoint; adding in several picks, skipping duplicates, removing one with renumbering, clearing all, cancelling the selector; the selector opening in the last folder, also after a relaunch; the hint for a left-out file; a changed file sent with its new content; the error naming a missing file, with no request sent; staying attached after a Generation; Cancel.
  - Output files: JPEG and WebP Output files are byte-identical to the served fixture encoded with the settings in this spec; a lossless WebP has the same pixels as the fixture, also for the transparent one; a greyed-out tick leaves the other formats unchanged; the checkbox state per Output format and after a relaunch.
  - Visiting the settings view: Prompt, Reference images, Candidate history and shown position are kept; a Generation finishing or failing meanwhile shows its Candidate or error on return; one still running can be cancelled on return; arrow keys in the settings view change nothing.
  - Fake Provider: a Generation with Reference images shows a higher Cost estimate.
- **Second seam: pure helpers.** The rules for picked files get Vitest unit tests: each supported extension in upper and lower case, an unsupported type, sizes just below and exactly at the limit, reaching and passing 16, duplicates among the attached and within one pick, duplicates not counting towards the limit, order, and several reasons in one pick.
- **File size is not a useful check for the encoder quality**: the flat `candidate.png` fixture comes out almost equally large at 80 and 90. Comparing with the expected encoding is reliable.
- **Prior art**: the end-to-end specs for Output format, transparent background, Generation, Candidate history, Cost estimate and Fake Provider, the Save dialog and image helpers, and the unit tests next to the main-process helpers.

## Out of Scope

- Using a Candidate directly as a Reference image; the user can Accept it and attach the saved file.
- Thumbnails of Reference images, drag and drop, pasting from the clipboard, and reordering.
- Remembering Reference images across restarts, or storing copies of them.
- Masks, markup, stored or continued edits, and other options of the image edit endpoint.
- Shrinking or converting Reference images before the upload.
- Showing or restoring the Generation quality or Reference images of a Candidate.
- Offering only the quality levels the chosen model supports, or estimating a Generation's cost in advance.
- The API's separate `complexity` setting.
- An adjustable compression quality for JPEG and WebP, and lossless JPEG.
- Keeping the Prompt or the Candidate history across restarts.

## Further Notes

- Terms follow `GLOSSARY.md`; this feature adds Reference image and Generation quality and widens Generation to include Reference images.
- Respects ADR 0001: the image edit endpoint is part of the OpenAI-compatible Images protocol and stays behind the provider interface. Respects ADR 0002: Lossless is read at Accept time.
- Supersedes two out-of-scope entries of the v1 spec: the image edit endpoint, for Reference images only, and the quality parameter.
- Losing the Candidate history on opening the settings view contradicted the glossary, which says it is lost when the app closes. Keeping the session state first makes the Reference images easier to add, since they would otherwise be lost the same way.
- Sources, read 2026-12-21: OpenAI's image edit reference and SDK give up to 16 images, each PNG, WebP or JPEG and smaller than 50 MB, and `quality` from `low` to `max` with the default `auto`, where `xhigh` and `max` need a 2.5 or 2.6 Sunburst or Flare model. OpenAI's image prompting guide refers to input images by position ("image 1", "the second image"). Reference images are billed as image input tokens.
- Measured on the fixture images with the installed encoder: lossless WebP was pixel-identical to the PNG and smaller on all three.
- The end-to-end tests run on the host; the Vitest unit tests also run in the sandbox and in the pre-commit hook.
