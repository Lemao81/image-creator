import { unreachableBaseUrl } from '../fake-image-api'
import { expect, test } from '../fixtures'
import { generate, promptField } from '../helpers/generation-helpers'
import {
  fetchLatestModels,
  modelListEntries,
  modelListFetchHint,
  saveSettings,
} from '../helpers/settings-helpers'

const prompt = 'A watercolour fox in a snowy forest'
const otherPrompt = 'A pencil sketch of a lighthouse at dusk'

test.use({ appArgs: ['--fake-provider'] })

test('generate with the fake provider ignores the settings', async ({ window }) => {
  const baseUrl = await unreachableBaseUrl()
  await saveSettings(window, {
    baseUrl,
    apiKey: 'x',
    model: 'x',
  })

  await window.getByRole('button', { name: 'Back' }).click()
  await expect(window.getByText('Fake Provider')).toBeVisible()

  await promptField(window).fill(prompt)
  await window.getByRole('button', { name: 'Generate' }).click()
  await expect(window.getByRole('img', { name: prompt })).toBeVisible()

  await promptField(window).fill(otherPrompt)
  await window.getByRole('button', { name: 'Generate' }).click()
  await expect(window.getByRole('img', { name: otherPrompt })).toBeVisible()
})

test('generate with the fake provider shows the cost estimate', async ({ window }) => {
  const baseUrl = await unreachableBaseUrl()
  await saveSettings(window, {
    baseUrl,
    apiKey: 'x',
    model: 'x',
  })

  await window.getByRole('button', { name: 'Back' }).click()
  await generate(window, prompt)

  await expect(window.getByText('≈ $0.032')).toBeVisible()
})

test('test connection with the fake provider always works', async ({ window }) => {
  const baseUrl = await unreachableBaseUrl()
  await window.getByLabel('Base URL').fill(baseUrl)
  await window.getByRole('button', { name: 'Test connection' }).click()

  await expect(window.getByRole('alert')).toHaveText('Connection works')
})

test('fetch with the fake provider adds its latest model', async ({ window }) => {
  const baseUrl = await unreachableBaseUrl()
  await window.getByLabel('Base URL').fill(baseUrl)
  await fetchLatestModels(window)

  await expect(modelListFetchHint(window)).toHaveText('Added 1 model: gpt-image-2.6-fake')
  await expect(modelListEntries(window)).toHaveText([
    'gpt-image-2.6-flare (fast iteration)',
    'gpt-image-2.6-sunburst (detailed work)',
    'gpt-image-2.6-fake',
  ])
})
