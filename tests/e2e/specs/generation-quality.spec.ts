import type { Locator, Page } from '@playwright/test'
import { samplePrompt } from '../constants'
import { expect, test } from '../fixtures'
import { generate, openMainView, promptField } from '../helpers/generation-helpers'
import { storedSetting } from '../helpers/settings-helpers'

function qualityField(window: Page): Locator {
  return window.getByRole('combobox', { name: 'Quality' })
}

async function chooseQuality(window: Page, label: string): Promise<void> {
  await qualityField(window).click()
  await window.getByRole('option', { name: label, exact: true }).click()
  await expect(qualityField(window)).toContainText(label)
}

test('open quality lists the levels', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await expect(qualityField(window)).toContainText('Auto')

  await qualityField(window).click()

  await expect(window.getByRole('option')).toHaveText([
    'Auto',
    'Low',
    'Medium',
    'High',
    'Extra high',
    'Max',
  ])
})

test('quality stands before transparent background', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)

  const fieldLabels = window.locator('label')

  await expect(fieldLabels).toContainText(['Output format', 'Quality', 'Transparent background'])
})

test('choose quality sends the level', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)

  for (const label of ['Low', 'Medium', 'High', 'Extra high', 'Max']) {
    await chooseQuality(window, label)
    await generate(window, `${samplePrompt} at ${label}`)
  }

  const [autoRequest, ...levelRequests] = fakeImageApi.generationRequests
  expect(autoRequest.body).not.toHaveProperty('quality')
  expect(levelRequests.map((r) => r.body.quality)).toEqual([
    'low',
    'medium',
    'high',
    'xhigh',
    'max',
  ])
})

test('refused quality shows the api message', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await chooseQuality(window, 'Max')
  fakeImageApi.failNextGeneration(400, "The model does not support quality 'max'")

  await promptField(window).fill(samplePrompt)
  await window.getByRole('button', { name: 'Generate' }).click()

  const banner = window.getByRole('alert')
  await expect(banner).toContainText('Generation failed')
  await expect(banner).toContainText("The model does not support quality 'max'")
  expect(fakeImageApi.generationRequests[0].body).toMatchObject({ quality: 'max' })
})

test('relaunch restores the quality', async ({ window, fakeImageApi, userDataDir, relaunch }) => {
  await openMainView(window, fakeImageApi)
  await chooseQuality(window, 'Extra high')
  await expect.poll(() => storedSetting(userDataDir, 'generationQuality')).toBe('xhigh')

  const { window: relaunched } = await relaunch()
  await expect(qualityField(relaunched)).toContainText('Extra high')
})
