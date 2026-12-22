import type { Locator, Page } from '@playwright/test'
import { fakeApiKey, fakeModel, otherSamplePrompt, samplePrompt } from '../constants'
import { expect } from '../fixtures'
import type { FakeImageApi } from '../types'
import { closeSettings, saveSettings } from './settings-helpers'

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

  await closeSettings(window)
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

export async function generateTwoCandidates(
  window: Page,
  fakeImageApi: FakeImageApi,
): Promise<void> {
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await generate(window, otherSamplePrompt)
}
