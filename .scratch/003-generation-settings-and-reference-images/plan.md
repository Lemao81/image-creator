# Plan: Generation quality, Reference images and better Output files

## [01 Keep the session when visiting the settings view](issues/01-keep-session-in-settings-view.md)

- [x] 1.1 Keep the Prompt, the Candidate history and the shown Candidate when visiting the settings view, with end-to-end tests
- [x] 1.2 Carry a running Generation and its error across a visit to the settings view, with end-to-end tests

## [02 Generation quality](issues/02-generation-quality.md)

- [x] 2.1 Pass the inputs of a Generation as one request object from the renderer to the provider
- [x] 2.2 Choose the Generation quality in the main view, send it with each Generation and remember it, with end-to-end tests

## [03 Better JPEG and WebP Output files](issues/03-jpeg-and-webp-output-files.md)

- [x] 3.1 Write JPEG and WebP Output files at quality 90, with end-to-end tests
- [x] 3.2 Add the Lossless checkbox for WebP Output files and remember it, with end-to-end tests
- [x] 3.3 Pass the inputs of an Accept as one request object

## [04 Generate with Reference images](issues/04-generate-with-reference-images.md)

- [x] 4.1 Attach Reference images with the file selector, list them by number and clear them, with unit and end-to-end tests
- [x] 4.2 Send a Generation with Reference images to the image edit endpoint, with end-to-end tests
- [x] 4.3 Fail a Generation with a message naming the Reference image that cannot be read, with an end-to-end test
- [x] 4.4 Report image input tokens for Reference images from the Fake Provider, with an end-to-end test
- [x] 4.5 Open the file selector in the folder of the last picked Reference images, also after a relaunch, with end-to-end tests

## [05 Reference image limits and removing single images](issues/05-reference-image-limits.md)

- [ ] 5.1 Remove a single Reference image from the list, with end-to-end tests
- [ ] 5.2 Decide which picked files to attach by type, size and count, with unit tests
- [ ] 5.3 Leave out picked files that break the limits and name them in a hint, with end-to-end tests
