# ImageCreator v1 plan

## [01 Scaffold and end-to-end harness](issues/01-scaffold-and-e2e-harness.md)

- [x] 1.1 📦 Add Electron Forge with Vite and TypeScript and a context-isolated window
- [x] 1.2 📦 Render an empty main view with React
- [x] 1.3 📦 Add Biome configuration and the check script
- [x] 1.4 📦 Add the Playwright harness, fake image API server and launch test

## [02 Provider settings](issues/02-provider-settings.md)

- [x] 2.1 Add the settings store with the encrypted API key
- [x] 2.2 📦 Add shadcn/ui with Tailwind to the renderer
- [x] 2.3 Add the settings view with icon button, back arrow and Save
- [x] 2.4 Open the settings view on first run

## [03 Generate and Accept tracer bullet](issues/03-generate-and-accept-tracer-bullet.md)

- [x] 3.1 Add the provider interface and OpenAI-compatible Generation
- [x] 3.2 Add the Prompt input, Generate button and preview
- [x] 3.3 Add Accept writing the Candidate through the Save dialog

## [04 Test connection](issues/04-test-connection.md)

- [x] 4.1 Add Test connection

## [05 Generation progress and errors](issues/05-generation-progress-and-errors.md)

- [x] 5.1 Add the running state with spinner, elapsed time and Cancel
- [x] 5.2 Add the error banner
- [x] 5.3 Add Ctrl+Enter to start a Generation

## [06 Candidate history](issues/06-candidate-history.md)

- [x] 6.1 Add the Candidate history slider with navigation and position
- [x] 6.2 Add the Prompt caption and "use this prompt"

## [07 Filename and remembered Save folder](issues/07-filename-and-save-folder.md)

- [x] 7.1 Prefill the Save dialog with the filename slug
- [x] 7.2 Remember the last Save folder across restarts

## [08 Output size](issues/08-output-size.md)

- [x] 8.1 Add the width and height combo boxes with coupling and persistence
- [x] 8.2 Choose the generation size from the model size table
- [x] 8.3 📦 Add the image library and crop and resize on Accept
- [x] 8.4 Add the live crop preview and the upscaling warning

## [09 JPEG, WebP and transparent background](issues/09-jpeg-webp-and-transparency.md)

- [x] 9.1 Add the Output format dropdown with PNG, JPEG and WebP
- [x] 9.2 Add the transparent-background checkbox
- [x] 9.3 Add the JPEG transparency hint

## [10 ICO output](issues/10-ico-output.md)

- [x] 10.1 Add ICO to the Output format dropdown with the size constraints
- [x] 10.2 Write multi-resolution ICO files on Accept

## [11 Current OpenAI image models](issues/11-current-openai-image-models.md)

- [x] 11.1 Compute the generation size for gpt-image-2.6 Sunburst and Flare from their size rules
- [x] 11.2 Drop the shut-down models and move the tests and the Model placeholder to the current models
- [x] 11.3 Offer the current models as Model presets with their use in parentheses
