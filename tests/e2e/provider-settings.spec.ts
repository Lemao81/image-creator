import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Locator } from '@playwright/test'
import { fakeModel } from './fake-image-api'
import { expect, test } from './fixtures'
import {
  fillSettings,
  modelField,
  openSettings,
  type SettingsInput,
  saveSettings,
} from './settings-helpers'

const settings: SettingsInput = {
  baseUrl: 'https://images.example.test/v1',
  apiKey: 'sk-test-secret',
  model: fakeModel,
}

async function width(locator: Locator): Promise<number> {
  return (await locator.boundingBox())?.width ?? 0
}

test('first run opens settings', async ({ window }) => {
  await expect(window.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(window.getByText('No API key set')).toBeVisible()
})

test('settings navigation', async ({ window }) => {
  await window.getByRole('button', { name: 'Back' }).click()
  await expect(window.getByRole('button', { name: 'Settings' })).toBeVisible()

  await openSettings(window)
  await expect(window.getByRole('heading', { name: 'Settings' })).toBeVisible()
})

test('settings restored', async ({ window, relaunch }) => {
  await saveSettings(window, settings)

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(relaunched.getByLabel('Base URL')).toHaveValue(settings.baseUrl)
  await expect(modelField(relaunched)).toHaveValue(settings.model)
  await expect(relaunched.getByLabel('API key')).toHaveValue('')
  await expect(relaunched.getByText('An API key is set')).toBeVisible()
})

test('encrypted api key', async ({ window, userDataDir }) => {
  await saveSettings(window, settings)

  const file = await readFile(path.join(userDataDir, 'settings.json'), 'utf8')
  expect(file).toContain(settings.baseUrl)
  expect(file).not.toContain(settings.apiKey)
})

test('empty api key kept', async ({ window, relaunch }) => {
  await saveSettings(window, settings)
  await saveSettings(window, { ...settings, apiKey: '', model: 'gpt-image-2.6-sunburst' })

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelField(relaunched)).toHaveValue('gpt-image-2.6-sunburst')
  await expect(relaunched.getByText('An API key is set')).toBeVisible()
})

test('model presets', async ({ window }) => {
  await modelField(window).fill('my-image-model')

  await window.getByRole('button', { name: 'Model presets' }).click()

  await expect(window.getByRole('menuitemradio')).toHaveText([
    'gpt-image-2.6-flare (fast iteration)',
    'gpt-image-2.6-sunburst (detailed work)',
  ])

  await expect(window.getByRole('menuitemradio', { checked: true })).toHaveCount(0)
  await expect
    .poll(() => width(window.getByRole('menu')))
    .toBeCloseTo(await width(modelField(window).locator('..')), 0)
})

test('model preset saved', async ({ window, relaunch }) => {
  await fillSettings(window, settings)

  await window.getByRole('button', { name: 'Model presets' }).click()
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
