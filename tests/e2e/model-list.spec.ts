import type { Locator } from '@playwright/test'
import { fakeModel } from './fake-image-api'
import { expect, test } from './fixtures'
import {
  fillSettings,
  modelField,
  modelListEntries,
  openSettings,
  type SettingsInput,
  saveSettings,
} from './settings-helpers'

const settings: SettingsInput = {
  baseUrl: 'https://images.example.test/v1',
  apiKey: 'sk-test-secret',
  model: fakeModel,
}

const startingEntries = [
  'gpt-image-2.6-flare (fast iteration)',
  'gpt-image-2.6-sunburst (detailed work)',
]

async function width(locator: Locator): Promise<number> {
  return (await locator.boundingBox())?.width ?? 0
}

test('starting entries', async ({ window }) => {
  await expect(modelListEntries(window)).toHaveText(startingEntries)
})

test('starting entries after upgrade', async ({ window, relaunch }) => {
  await saveSettings(window, settings)

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelListEntries(relaunched)).toHaveText(startingEntries)
})

test('model field offers entries', async ({ window }) => {
  await modelField(window).fill('my-image-model')

  await window.getByRole('button', { name: 'Choose model' }).click()

  await expect(window.getByRole('menuitemradio')).toHaveText(startingEntries)
  await expect(window.getByRole('menuitemradio', { checked: true })).toHaveCount(0)
  await expect
    .poll(() => width(window.getByRole('menu')))
    .toBeCloseTo(await width(modelField(window).locator('..')), 0)
})

test('chosen entry saved', async ({ window, relaunch }) => {
  await fillSettings(window, settings)

  await window.getByRole('button', { name: 'Choose model' }).click()
  await expect(window.getByRole('menuitemradio', { name: /flare/ })).toBeChecked()
  await window.getByRole('menuitemradio', { name: /sunburst/ }).click()
  await expect(window.getByRole('menu')).toBeHidden()
  await expect(modelField(window)).toHaveValue('gpt-image-2.6-sunburst')
  await window.getByRole('button', { name: 'Save' }).click()
  await expect(window.getByRole('status')).toHaveText('Saved')

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelField(relaunched)).toHaveValue('gpt-image-2.6-sunburst')
})

test('typed model saved', async ({ window, relaunch }) => {
  await saveSettings(window, { ...settings, model: 'my-image-model' })

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelField(relaunched)).toHaveValue('my-image-model')
})
