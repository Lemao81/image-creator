import type { Locator, Page } from '@playwright/test'
import { type FakeImageApi, fakeApiKey, fakeModel } from '../fake-image-api'
import { expect } from '../fixtures'
import { saveSettings } from './settings-helpers'

export function promptField(window: Page): Locator {
  return window.getByLabel('Prompt', { exact: true })
}

export async function openMainView(
  window: Page,
  fakeImageApi: FakeImageApi,
  model = fakeModel,
): Promise<void> {
  await saveSettings(window, {
    baseUrl: fakeImageApi.baseUrl,
    apiKey: fakeApiKey,
    model,
  })

  await window.getByRole('button', { name: 'Back' }).click()
  await expect(window.getByText('No Candidate yet')).toBeVisible()
}

export async function startHeldGeneration(
  window: Page,
  fakeImageApi: FakeImageApi,
  prompt: string,
): Promise<() => void> {
  const release = fakeImageApi.holdGenerations()

  await promptField(window).fill(prompt)
  await window.getByRole('button', { name: 'Generate' }).click()
  await expect(window.getByRole('status')).toBeVisible()

  return release
}

export async function generate(window: Page, prompt: string): Promise<void> {
  await promptField(window).fill(prompt)
  await window.getByRole('button', { name: 'Generate' }).click()
  await expect(window.getByRole('img', { name: prompt })).toBeVisible()
}
