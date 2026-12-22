import { expect, test } from '../fixtures'
import { clearClipboard, clipboardText } from '../helpers/clipboard-helpers'
import { promptField } from '../helpers/generation-helpers'
import { closeSettings } from '../helpers/settings-helpers'

const untrimmedPrompt = '  A clay teapot on a windowsill  '

test('copy prompt fills the clipboard', async ({ app, window }) => {
  await clearClipboard(app)
  await closeSettings(window)
  await promptField(window).fill(untrimmedPrompt)

  await window.getByRole('button', { name: 'Copy Prompt' }).click()

  await expect(window.getByRole('button', { name: 'Copied' })).toBeVisible()
  expect(await clipboardText(app)).toBe(untrimmedPrompt)
  await expect(window.getByRole('button', { name: 'Copy Prompt' })).toBeVisible()
  await expect(window.getByRole('button', { name: 'Copied' })).toBeHidden()
})

test('empty prompt disables copy', async ({ window }) => {
  await closeSettings(window)
  const copy = window.getByRole('button', { name: 'Copy Prompt' })
  await expect(copy).toBeDisabled()

  await promptField(window).fill(untrimmedPrompt)
  await expect(copy).toBeEnabled()

  await promptField(window).fill('')
  await expect(copy).toBeDisabled()
})
