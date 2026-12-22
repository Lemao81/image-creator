import type { Locator, Page } from '@playwright/test'
import { expect, test } from '../fixtures'
import { generate, openMainView } from '../helpers/generation-helpers'
import { storedSetting } from '../helpers/settings-helpers'

const prompt = 'A paper lantern floating at night'

function transparentBackground(window: Page): Locator {
  return window.getByRole('checkbox', { name: 'Transparent background' })
}

test('check transparent background sends the option', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await expect(transparentBackground(window)).not.toBeChecked()
  await generate(window, prompt)

  await transparentBackground(window).check()
  await generate(window, `${prompt}, transparent`)

  const [opaqueRequest, transparentRequest] = fakeImageApi.generationRequests
  expect(opaqueRequest.body).not.toHaveProperty('background')
  expect(transparentRequest.body).toMatchObject({ background: 'transparent' })
})

test('relaunch restores transparent background', async ({
  window,
  fakeImageApi,
  userDataDir,
  relaunch,
}) => {
  await openMainView(window, fakeImageApi)
  await transparentBackground(window).check()
  await expect.poll(() => storedSetting(userDataDir, 'transparentBackground')).toBe(true)

  const { window: relaunched } = await relaunch()
  await expect(transparentBackground(relaunched)).toBeChecked()
})
