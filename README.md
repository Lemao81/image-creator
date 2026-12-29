# ImageCreator

A desktop app that turns a text prompt into an image file. It calls an OpenAI-compatible image API, keeps every result of the session for comparison, and saves the one you accept in exactly the size and format you need.

## Features

- Works with OpenAI, Azure OpenAI and any gateway that speaks the OpenAI Images protocol.
- Browse all candidates of a session and reuse the prompt of any of them.
- Save as PNG, JPEG, WebP or ICO at any size from 1 to 4096 px, centre-cropped rather than stretched.
- Shows a cost estimate for each generation, based on the token usage the API reports.
- Keeps your own list of models and can fetch the latest ones from the API.
- Stores the API key encrypted on disk.

## Requirements

- Windows (the installer is built with Squirrel)
- Node.js 24.21.0
- pnpm 12.10.1

## Getting started

```powershell
pnpm install
pnpm start
```

On first start the settings view opens: enter the base URL, API key and model, then use **Test connection** to check them.

To try the app without an API key, start it with the fake provider, which answers every generation with a stock image:

```powershell
pnpm start:fake
```

## Development

| Command | Purpose |
| --- | --- |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | Package the app and run the end-to-end tests (Playwright) |
| `pnpm typecheck` | Type-check with TypeScript |
| `pnpm es:lint` / `pnpm es:fix` | Lint with ESLint / apply fixes |
| `pnpm bm:check:dev` / `pnpm bm:fix` | Check with Biome / apply fixes |

`pnpm install` points Git at the hooks in `.githooks`. Domain terms are defined in [GLOSSARY.md](GLOSSARY.md), design decisions are recorded in [docs/adr](docs/adr).

## Project structure

```text
src/
  main/        Electron main process: IPC handlers, image API providers, image processing
  preload/     Bridge that exposes the main process API to the renderer
  renderer/    React UI: pages, components, hooks
  shared/      Constants and types used by more than one process
tests/e2e/     Playwright end-to-end tests
fixtures/      Stock images for the fake provider and the tests
docs/adr/      Architecture decision records
.scratch/      Feature specs, plans and issues
```

## Building

| Command | Output |
| --- | --- |
| `pnpm package` | The app folder `out/ImageCreator-win32-x64` with `ImageCreator.exe`; to move the app, copy the whole folder |
| `pnpm make` | Everything `pnpm package` builds, plus an installer in `out/make` |

The app keeps its settings in `%APPDATA%\ImageCreator\settings.json`, or in `%APPDATA%\ImageCreator\fake-provider\settings.json` when started with the fake provider.

## Tech stack

Electron with Electron Forge and Vite, React, Tailwind CSS with shadcn/ui, and sharp for image processing.
