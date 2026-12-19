import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fakeModel } from '../fake-image-api'
import { expect, test } from '../fixtures'
import {
  modelField,
  openSettings,
  type SettingsInput,
  saveSettings,
} from '../helpers/settings-helpers'

const settings: SettingsInput = {
  baseUrl: 'https://images.example.test/v1',
  apiKey: 'sk-test-secret',
  model: fakeModel,
}

test('first run opens settings', async ({ window }) => {
  await expect(window.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(window.getByText('No API key set')).toBeVisible()
})

test('back and settings buttons switch the view', async ({ window }) => {
  await window.getByRole('button', { name: 'Back' }).click()
  await expect(window.getByRole('button', { name: 'Settings' })).toBeVisible()

  await openSettings(window)
  await expect(window.getByRole('heading', { name: 'Settings' })).toBeVisible()
})

test('relaunch restores the settings', async ({ window, relaunch }) => {
  await saveSettings(window, settings)

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(relaunched.getByLabel('Base URL')).toHaveValue(settings.baseUrl)
  await expect(modelField(relaunched)).toHaveValue(settings.model)
  await expect(relaunched.getByLabel('API key')).toHaveValue('')
  await expect(relaunched.getByText('An API key is set')).toBeVisible()
})

test('save encrypts the api key', async ({ window, userDataDir }) => {
  await saveSettings(window, settings)

  const file = await readFile(path.join(userDataDir, 'settings.json'), 'utf8')
  expect(file).toContain(settings.baseUrl)
  expect(file).not.toContain(settings.apiKey)
})

test('save with empty api key keeps the stored key', async ({ window, relaunch }) => {
  await saveSettings(window, settings)
  await saveSettings(window, {
    ...settings,
    apiKey: '',
    model: 'gpt-image-2.6-sunburst',
  })

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelField(relaunched)).toHaveValue('gpt-image-2.6-sunburst')
  await expect(relaunched.getByText('An API key is set')).toBeVisible()
})
