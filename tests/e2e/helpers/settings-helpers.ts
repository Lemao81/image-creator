import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Locator, Page } from '@playwright/test'
import { fakeApiKey, fakeModel } from '../constants'
import { expect } from '../fixtures'

export type SettingsInput = {
  baseUrl: string
  apiKey: string
  model: string
}

export const sampleSettings: SettingsInput = {
  baseUrl: 'https://images.example.test/v1',
  apiKey: fakeApiKey,
  model: fakeModel,
}

export function modelField(window: Page): Locator {
  return window.getByLabel('Model', { exact: true })
}

export function modelListEntries(window: Page): Locator {
  return window.getByRole('list', { name: 'Model list' }).getByRole('listitem')
}

export function modelListFetchHint(window: Page): Locator {
  return window.getByRole('group', { name: 'Model list' }).getByRole('status')
}

export async function fetchLatestModels(window: Page): Promise<void> {
  await window.getByRole('button', { name: 'Fetch latest models' }).click()
}

export async function addModelListEntry(window: Page, name: string, note = ''): Promise<void> {
  await window.getByLabel('Model name').fill(name)
  await window.getByLabel('Note (optional)').fill(note)
  await window.getByRole('button', { name: 'Add' }).click()
}

export async function emptyModelList(window: Page): Promise<void> {
  await window.getByRole('button', { name: 'Remove gpt-image-2.6-flare' }).click()
  await window.getByRole('button', { name: 'Remove gpt-image-2.6-sunburst' }).click()
  await expect(modelListEntries(window)).toHaveCount(0)
}

export async function openModelMenu(window: Page): Promise<void> {
  await window.getByRole('button', { name: 'Choose model' }).click()
}

export async function openSettings(window: Page): Promise<void> {
  await window.getByRole('button', { name: 'Settings' }).click()
  await expect(window.getByRole('heading', { name: 'Settings' })).toBeVisible()
}

export async function closeSettings(window: Page): Promise<void> {
  await window.getByRole('button', { name: 'Back' }).click()
  await expect(window.getByRole('button', { name: 'Settings' })).toBeVisible()
}

export async function fillSettings(
  window: Page,
  { baseUrl, apiKey, model }: SettingsInput,
): Promise<void> {
  await window.getByLabel('Base URL').fill(baseUrl)
  await window.getByLabel('API key').fill(apiKey)
  await modelField(window).fill(model)
}

export async function saveSettings(window: Page, settings: SettingsInput): Promise<void> {
  await fillSettings(window, settings)
  await window.getByRole('button', { name: 'Save' }).click()
  await expect(window.getByRole('status')).toHaveText('Saved')
}

export async function storedSetting(userDataDir: string, key: string): Promise<unknown> {
  const file = await readFile(path.join(userDataDir, 'settings.json'), 'utf8')

  return (JSON.parse(file) as Record<string, unknown>)[key]
}
