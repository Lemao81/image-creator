# 04: Generate with Reference images

**What to build:** Below the Prompt, the user adds Reference images with the system's file selector. They appear as a numbered list of filenames, in the order they are sent, so the Prompt can refer to "image 1". Picking again adds more, and a clear icon button removes them all. A Generation with Reference images goes to the image API's edit endpoint with the files as they are on disk at that moment; without any, it goes to the generation endpoint as before. See the spec's Reference images stories (9, 11–20, 23, 29–39, 52, 59) and the Choosing the endpoint, Edit request, Picking Reference images, Reading Reference images, Reference images field, Session state and Fake Provider decisions. Limits, the hint for left-out files and removing a single Reference image follow in issue 05.

**Blocked by:** 01 Keep the session when visiting the settings view, 02 Generation quality

**Status:** ready-for-agent

- [x] "Add reference images", between the Prompt field and the Generate button, opens a file selector that allows several files and filters for PNG, JPEG and WebP; cancelling it changes nothing.
- [x] The attached Reference images appear as a numbered list of filenames, each showing its full path on hover; without any, neither the list nor the clear button is shown.
- [x] Picking again appends the new files; a path that is already attached is skipped.
- [x] The clear icon button removes all Reference images.
- [x] Reference images stay attached after a Generation, after "Use this prompt" and after a visit to the settings view, and are gone after a relaunch.
- [x] A Generation with Reference images is sent to the image edit endpoint as multipart form data, each file as an `image[]` part with its filename, content type and unchanged content, in list order; without any, the request to the generation endpoint is the same as before.
- [x] Model, Prompt, generation size, Generation quality and transparent background follow the same rules on both endpoints, and so do the Candidate, its Cost estimate, API errors and Cancel.
- [x] Each Generation reads the files afresh, so a file changed on disk is sent with its new content.
- [x] When a file cannot be read, the Generation fails with a message naming it, and no request is sent.
- [x] Changing the attached Reference images during a Generation affects only the next one.
- [ ] The Fake Provider accepts Reference images and reports a fixed number of image input tokens for each, which raises the Cost estimate; without any, its Cost estimate is unchanged.
- [ ] The file selector opens in the folder of the last picked Reference images, also after a relaunch; cancelling it keeps the remembered folder, and the Save folder stays independent of it.
- [x] Vitest unit tests cover appending in order and skipping duplicates, among the attached files and within one pick.
- [ ] The fake image API answers the image edit endpoint, recording the endpoint, the text fields and the uploaded files, and a stub stands in for the file selector; end-to-end tests cover the behaviours above.

## Steps

1. Attach Reference images with the file selector, list them by number and clear them, with unit and end-to-end tests.
2. Send a Generation with Reference images to the image edit endpoint, with end-to-end tests.
3. Fail a Generation with a message naming the Reference image that cannot be read, with an end-to-end test.
4. Report image input tokens for Reference images from the Fake Provider, with an end-to-end test.
5. Open the file selector in the folder of the last picked Reference images, also after a relaunch, with end-to-end tests.
