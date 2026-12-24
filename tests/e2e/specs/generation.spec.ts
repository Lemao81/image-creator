import { mkdir, mkdtemp, readdir } from 'node:fs/promises'
import path from 'node:path'
import type { Page } from '@playwright/test'
import {
  fakeApiKey,
  fakeModel,
  fixtureImagePaths,
  otherSamplePrompt,
  otherSamplePromptSlug,
  samplePrompt,
  samplePromptSlug,
} from '../constants'
import { expect, test } from '../fixtures'
import {
  generate,
  openMainView,
  promptField,
  startHeldGeneration,
} from '../helpers/generation-helpers'
import { imagePixels } from '../helpers/image-helpers'
import { closedPortBaseUrl } from '../helpers/network-helpers'
import { saveDialogOptions, saveDialogShown, stubSaveDialog } from '../helpers/save-dialog-helpers'
import { closeSettings, saveSettings } from '../helpers/settings-helpers'
import type { FakeImageApi } from '../types'

async function generateCandidate(
  window: Page,
  fakeImageApi: FakeImageApi,
  model = fakeModel,
): Promise<void> {
  await openMainView(window, fakeImageApi, model)
  await generate(window, samplePrompt)
}

for (const model of ['gpt-image-2.6-flare', 'gpt-image-2.6-sunburst']) {
  test(`generate with ${model} shows the preview`, async ({ window, fakeImageApi }) => {
    await generateCandidate(window, fakeImageApi, model)

    const preview = window.getByRole('img', { name: samplePrompt })
    await expect(preview).toHaveJSProperty('naturalWidth', 1024)
    await expect(preview).toHaveJSProperty('naturalHeight', 1024)
    expect(fakeImageApi.generationRequests).toMatchObject([
      { authorization: `Bearer ${fakeApiKey}`, body: { model, prompt: samplePrompt } },
    ])
  })
}

test('generate with a url response shows the preview', async ({ window, fakeImageApi }) => {
  fakeImageApi.serveUrlImages()
  await generateCandidate(window, fakeImageApi)

  const preview = window.getByRole('img', { name: samplePrompt })
  await expect(preview).toHaveJSProperty('naturalWidth', 1024)
  await expect(preview).toHaveJSProperty('naturalHeight', 1024)
})

test('enter prompt enables generate', async ({ window }) => {
  await closeSettings(window)
  const generate = window.getByRole('button', { name: 'Generate' })
  await expect(generate).toBeDisabled()

  await promptField(window).fill('   ')
  await expect(generate).toBeDisabled()

  await promptField(window).fill(samplePrompt)
  await expect(generate).toBeEnabled()
})

test('accept writes the candidate', async ({ app, window, fakeImageApi, userDataDir }) => {
  const filePath = path.join(userDataDir, 'accepted.png')
  await stubSaveDialog(app, filePath)
  await generateCandidate(window, fakeImageApi)

  await window.getByRole('button', { name: 'Accept' }).click()

  const fixturePixels = await imagePixels(fixtureImagePaths[0])
  await expect.poll(() => imagePixels(filePath)).toEqual(fixturePixels)
})

test('cancel save dialog writes no file', async ({ app, window, fakeImageApi, userDataDir }) => {
  await stubSaveDialog(app, undefined)
  await generateCandidate(window, fakeImageApi)

  await window.getByRole('button', { name: 'Accept' }).click()

  await expect.poll(() => saveDialogShown(app)).toBe(true)
  const files = await readdir(userDataDir)
  expect(files.filter((file) => path.extname(file) === '.png')).toEqual([])
})

for (const [name, candidatePrompt, defaultPath] of [
  ['slug', 'A watercolour Fox, in "snow"!', 'a-watercolour-fox-in-snow.png'],
  [
    'long slug',
    'A watercolour fox in a snowy forest at dusk with northern lights',
    'a-watercolour-fox-in-a-snowy-forest-at-dusk-with.png',
  ],
]) {
  test(`accept prefills the ${name} as filename`, async ({ app, window, fakeImageApi }) => {
    await stubSaveDialog(app, undefined)
    await openMainView(window, fakeImageApi)
    await generate(window, candidatePrompt)

    await window.getByRole('button', { name: 'Accept' }).click()

    await expect.poll(() => saveDialogOptions(app)).toMatchObject({ defaultPath })
  })
}

test('accept opens in the last save folder', async ({ app, window, fakeImageApi, userDataDir }) => {
  const saveFolder = await mkdtemp(path.join(userDataDir, 'outputs-'))
  await stubSaveDialog(app, path.join(saveFolder, 'first.png'))
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await window.getByRole('button', { name: 'Accept' }).click()
  await expect.poll(() => readdir(saveFolder)).toEqual(['first.png'])

  await stubSaveDialog(app, undefined)
  await window.getByRole('button', { name: 'Accept' }).click()

  await expect
    .poll(() => saveDialogOptions(app))
    .toMatchObject({
      defaultPath: path.join(saveFolder, `${samplePromptSlug}.png`),
    })
})

test('relaunch restores the save folder', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
  relaunch,
}) => {
  const saveFolder = await mkdtemp(path.join(userDataDir, 'outputs-'))
  await stubSaveDialog(app, path.join(saveFolder, 'first.png'))
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await window.getByRole('button', { name: 'Accept' }).click()
  await expect.poll(() => readdir(saveFolder)).toEqual(['first.png'])

  const relaunched = await relaunch()
  await stubSaveDialog(relaunched.app, undefined)
  await generate(relaunched.window, otherSamplePrompt)
  await relaunched.window.getByRole('button', { name: 'Accept' }).click()

  await expect
    .poll(() => saveDialogOptions(relaunched.app))
    .toMatchObject({
      defaultPath: path.join(saveFolder, `${otherSamplePromptSlug}.png`),
    })
})

test('failed folder write still writes the file', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const saveFolder = await mkdtemp(path.join(userDataDir, 'outputs-'))
  await stubSaveDialog(app, path.join(saveFolder, 'first.png'))
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await mkdir(path.join(userDataDir, 'settings.json.tmp'))

  await window.getByRole('button', { name: 'Accept' }).click()

  await expect.poll(() => readdir(saveFolder)).toEqual(['first.png'])
})

test('running generation shows progress', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  const release = await startHeldGeneration(window, fakeImageApi, samplePrompt)

  const progress = window.getByRole('status')
  await expect(progress).toContainText('Generating… 0 s')
  await expect(progress).toContainText('Generating… 1 s')
  await expect(window.getByRole('button', { name: 'Generate' })).toBeDisabled()
  await promptField(window).fill(otherSamplePrompt)
  await expect(promptField(window)).toHaveValue(otherSamplePrompt)

  release()

  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()
  await expect(progress).toBeHidden()
  await expect(window.getByRole('button', { name: 'Cancel' })).toBeHidden()
  await expect(window.getByRole('button', { name: 'Generate' })).toBeEnabled()
})

test('ctrl+enter starts a generation', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  const promptInput = promptField(window)

  await promptInput.press('Control+Enter')
  await expect(window.getByRole('status')).toBeHidden()

  const release = fakeImageApi.holdGenerations()
  await promptInput.fill(samplePrompt)
  await promptInput.press('Control+Enter')

  await expect(window.getByRole('status')).toBeVisible()
  await expect(promptInput).toHaveValue(samplePrompt)
  await promptInput.press('Control+Enter')

  release()

  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()
  expect(fakeImageApi.generationRequests).toMatchObject([{ body: { prompt: samplePrompt } }])
})

test('cancel keeps the preview', async ({ window, fakeImageApi }) => {
  await generateCandidate(window, fakeImageApi)
  const release = await startHeldGeneration(window, fakeImageApi, otherSamplePrompt)

  await window.getByRole('button', { name: 'Cancel' }).click()

  await expect(window.getByRole('status')).toBeHidden()
  await expect(window.getByRole('button', { name: 'Generate' })).toBeEnabled()
  await expect
    .poll(() => fakeImageApi.abortedGenerationRequests)
    .toMatchObject([{ body: { prompt: otherSamplePrompt } }])

  release()

  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()
  await expect(window.getByRole('img', { name: otherSamplePrompt })).toBeHidden()
})

test('api error shows the banner until the next generation', async ({ window, fakeImageApi }) => {
  await generateCandidate(window, fakeImageApi)
  fakeImageApi.failNextGeneration(400, 'Your request was rejected by the safety system')

  await promptField(window).fill(otherSamplePrompt)
  await window.getByRole('button', { name: 'Generate' }).click()

  const banner = window.getByRole('alert')
  await expect(banner).toContainText('Generation failed')
  await expect(banner).toContainText('400')
  await expect(banner).toContainText('Your request was rejected by the safety system')
  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()
  await expect(window.getByRole('button', { name: 'Generate' })).toBeEnabled()

  const release = fakeImageApi.holdGenerations()
  await window.getByRole('button', { name: 'Generate' }).click()

  await expect(window.getByRole('status')).toBeVisible()
  await expect(banner).toBeHidden()

  release()

  await expect(window.getByRole('img', { name: otherSamplePrompt })).toBeVisible()
  await expect(banner).toBeHidden()
})

test('network error shows the banner', async ({ window }) => {
  const baseUrl = await closedPortBaseUrl()
  await saveSettings(window, {
    baseUrl,
    apiKey: fakeApiKey,
    model: fakeModel,
  })

  await closeSettings(window)

  await promptField(window).fill(samplePrompt)
  await window.getByRole('button', { name: 'Generate' }).click()

  const banner = window.getByRole('alert')
  await expect(banner).toContainText('Generation failed')
  await expect(banner).toContainText('ECONNREFUSED')
  await expect(window.getByText('No Candidate yet')).toBeVisible()
})
