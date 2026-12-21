import type { Page } from '@playwright/test'
import {
  type FakeImageApi,
  fakeApiKey,
  fakeModel,
  otherSamplePrompt,
  samplePrompt,
} from '../fake-image-api'
import { expect, test } from '../fixtures'
import { generate, openMainView, promptField } from '../helpers/generation-helpers'
import { openSettings, saveSettings } from '../helpers/settings-helpers'

async function generateTwoCandidates(window: Page, fakeImageApi: FakeImageApi): Promise<void> {
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await generate(window, otherSamplePrompt)
}

async function startHeldGeneration(window: Page, fakeImageApi: FakeImageApi): Promise<() => void> {
  await openMainView(window, fakeImageApi)
  const release = fakeImageApi.holdGenerations()

  await promptField(window).fill(samplePrompt)
  await window.getByRole('button', { name: 'Generate' }).click()
  await expect(window.getByRole('status')).toBeVisible()

  return release
}

async function openSettingsView(window: Page): Promise<void> {
  await openSettings(window)
  await expect(window.getByRole('heading', { name: 'Settings' })).toBeVisible()
}

async function goBack(window: Page): Promise<void> {
  await window.getByRole('button', { name: 'Back' }).click()
  await expect(window.getByRole('button', { name: 'Settings' })).toBeVisible()
}

test('settings visit keeps the prompt', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await promptField(window).fill('A draft prompt')

  await openSettingsView(window)
  await goBack(window)

  await expect(promptField(window)).toHaveValue('A draft prompt')
})

test('settings visit keeps the candidate history', async ({ window, fakeImageApi }) => {
  await generateTwoCandidates(window, fakeImageApi)
  await window.getByRole('button', { name: 'Previous Candidate' }).click()
  await expect(window.getByText('1 / 2')).toBeVisible()

  await openSettingsView(window)
  await goBack(window)

  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()
  await expect(window.getByText('1 / 2')).toBeVisible()

  await window.getByRole('button', { name: 'Next Candidate' }).click()
  await expect(window.getByRole('img', { name: otherSamplePrompt })).toBeVisible()
  await expect(window.getByText('2 / 2')).toBeVisible()
})

test('arrow keys in the settings view keep the candidate', async ({ window, fakeImageApi }) => {
  await generateTwoCandidates(window, fakeImageApi)
  await window.getByRole('button', { name: 'Previous Candidate' }).click()
  await expect(window.getByText('1 / 2')).toBeVisible()

  await openSettingsView(window)
  await window.keyboard.press('ArrowRight')
  await goBack(window)

  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()
  await expect(window.getByText('1 / 2')).toBeVisible()
})

test('generation finishing in settings shows its candidate', async ({ window, fakeImageApi }) => {
  const release = await startHeldGeneration(window, fakeImageApi)

  await openSettingsView(window)
  release()
  await goBack(window)

  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()
  await expect(window.getByText('1 / 1')).toBeVisible()
  await expect(window.getByRole('status')).toBeHidden()
})

test('generation failing in settings shows its error', async ({ window, fakeImageApi }) => {
  fakeImageApi.failNextGeneration(400, 'Your request was rejected by the safety system')
  const release = await startHeldGeneration(window, fakeImageApi)

  await openSettingsView(window)
  release()
  await goBack(window)

  const banner = window.getByRole('alert')
  await expect(banner).toContainText('Generation failed')
  await expect(banner).toContainText('Your request was rejected by the safety system')
  await expect(window.getByText('No Candidate yet')).toBeVisible()
})

test('generation running on return keeps its progress', async ({ window, fakeImageApi }) => {
  const release = await startHeldGeneration(window, fakeImageApi)
  const progress = window.getByRole('status')
  await expect(progress).toContainText('Generating… 1 s')

  await openSettingsView(window)
  await goBack(window)

  await expect(progress).toBeVisible()
  expect(await progress.textContent()).toMatch(/Generating… [1-9]\d* s/)

  await window.getByRole('button', { name: 'Cancel' }).click()

  await expect(progress).toBeHidden()
  await expect
    .poll(() => fakeImageApi.abortedGenerationRequests)
    .toMatchObject([{ body: { prompt: samplePrompt } }])

  release()

  await expect(window.getByText('No Candidate yet')).toBeVisible()
})

test('running generation keeps its starting model', async ({ window, fakeImageApi }) => {
  const release = await startHeldGeneration(window, fakeImageApi)

  await openSettingsView(window)
  await saveSettings(window, {
    baseUrl: fakeImageApi.baseUrl,
    apiKey: fakeApiKey,
    model: 'gpt-image-2.6-sunburst',
  })

  release()
  await goBack(window)

  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()

  await generate(window, otherSamplePrompt)

  expect(fakeImageApi.generationRequests).toMatchObject([
    { body: { model: fakeModel, prompt: samplePrompt } },
    { body: { model: 'gpt-image-2.6-sunburst', prompt: otherSamplePrompt } },
  ])
})
