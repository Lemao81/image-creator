import { expect, test } from '../fixtures'
import { killApp, moveWindow, waitForSavedBounds, windowBounds } from '../helpers/window-helpers'

const bounds = {
  x: 120,
  y: 120,
  width: 800,
  height: 600,
}

test('launch renders the app', async ({ window }) => {
  await expect(window.getByRole('main')).toBeAttached()
})

test('relaunch restores the window position and size', async ({ app, window, relaunch }) => {
  await expect(window.getByRole('main')).toBeAttached()
  await moveWindow(app, bounds)

  const relaunched = await relaunch()

  expect(await windowBounds(relaunched.app)).toEqual(bounds)
})

test('relaunch after a kill restores the window position and size', async ({
  app,
  window,
  userDataDir,
  relaunch,
}) => {
  await expect(window.getByRole('main')).toBeAttached()
  await moveWindow(app, bounds)
  await waitForSavedBounds(userDataDir, bounds)
  await killApp(app)

  const relaunched = await relaunch()

  expect(await windowBounds(relaunched.app)).toEqual(bounds)
})
