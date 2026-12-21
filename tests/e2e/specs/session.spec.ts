import type { Page } from '@playwright/test'
import { type FakeImageApi, otherSamplePrompt, samplePrompt } from '../fake-image-api'
import { expect, test } from '../fixtures'
import { generate, openMainView, promptField } from '../helpers/generation-helpers'
import { openSettings } from '../helpers/settings-helpers'

async function generateTwoCandidates(window: Page, fakeImageApi: FakeImageApi): Promise<void> {
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await generate(window, otherSamplePrompt)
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
