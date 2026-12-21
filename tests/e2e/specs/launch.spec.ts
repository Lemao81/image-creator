import { expect, test } from '../fixtures'
import { moveWindow, windowBounds } from '../helpers/window-helpers'

test('launch renders the app', async ({ window }) => {
  await expect(window.getByRole('main')).toBeAttached()
})

test('relaunch restores the window position and size', async ({ app, window, relaunch }) => {
  const bounds = {
    x: 120,
    y: 120,
    width: 800,
    height: 600,
  }

  await expect(window.getByRole('main')).toBeAttached()
  await moveWindow(app, bounds)

  const relaunched = await relaunch()

  expect(await windowBounds(relaunched.app)).toEqual(bounds)
})
