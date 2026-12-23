import type { Page } from '@playwright/test'
import { fakeApiKey, fixtureImagePaths, otherSamplePrompt, samplePrompt } from '../constants'
import { expect, test } from '../fixtures'
import { generate, promptField } from '../helpers/generation-helpers'
import { closedPortBaseUrl } from '../helpers/network-helpers'
import { pickReferenceImages } from '../helpers/reference-image-helpers'
import {
  closeSettings,
  fetchLatestModels,
  modelListEntries,
  modelListFetchHint,
  saveSettings,
} from '../helpers/settings-helpers'

test.use({ appArgs: ['--fake-provider'] })

async function openMainViewWithUnusableSettings(window: Page): Promise<void> {
  const baseUrl = await closedPortBaseUrl()
  await saveSettings(window, {
    baseUrl,
    apiKey: fakeApiKey,
    model: 'x',
  })

  await closeSettings(window)
}

test('generate with the fake provider ignores the settings', async ({ window }) => {
  await openMainViewWithUnusableSettings(window)
  await expect(window.getByText('Fake Provider')).toBeVisible()

  await promptField(window).fill(samplePrompt)
  await window.getByRole('button', { name: 'Generate' }).click()
  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()

  await promptField(window).fill(otherSamplePrompt)
  await window.getByRole('button', { name: 'Generate' }).click()
  await expect(window.getByRole('img', { name: otherSamplePrompt })).toBeVisible()
})

test('generate with the fake provider shows the cost estimate', async ({ window }) => {
  await openMainViewWithUnusableSettings(window)
  await generate(window, samplePrompt)

  await expect(window.getByText('≈ $0.032')).toBeVisible()
})

test('reference images raise the fake provider cost estimate', async ({ app, window }) => {
  const [candidatePath, otherCandidatePath] = fixtureImagePaths
  await openMainViewWithUnusableSettings(window)
  await pickReferenceImages(app, window, [candidatePath, otherCandidatePath])

  await generate(window, samplePrompt)
  await window.getByRole('button', { name: '≈ $0.040' }).hover()

  await expect(window.getByText('Image input: 1,000 tokens × $8 / 1M = $0.008')).toBeVisible()
})

test('test connection with the fake provider always works', async ({ window }) => {
  const baseUrl = await closedPortBaseUrl()
  await window.getByLabel('Base URL').fill(baseUrl)
  await window.getByRole('button', { name: 'Test connection' }).click()

  await expect(window.getByRole('alert')).toHaveText('Connection works')
})

test('fetch with the fake provider adds its latest model', async ({ window }) => {
  const baseUrl = await closedPortBaseUrl()
  await window.getByLabel('Base URL').fill(baseUrl)
  await fetchLatestModels(window)

  await expect(modelListFetchHint(window)).toHaveText('Added 1 model: gpt-image-2.6-fake')
  await expect(modelListEntries(window)).toHaveText([
    'gpt-image-2.6-flare (fast iteration)',
    'gpt-image-2.6-sunburst (detailed work)',
    'gpt-image-2.6-fake',
  ])
})
