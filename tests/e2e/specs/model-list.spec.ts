import type { Locator } from '@playwright/test'
import { fakeModel } from '../fake-image-api'
import { expect, test } from '../fixtures'
import {
  addModelListEntry,
  fillSettings,
  modelField,
  modelListEntries,
  openModelMenu,
  openSettings,
  sampleSettings,
  saveSettings,
} from '../helpers/settings-helpers'

const startingEntries = [
  'gpt-image-2.6-flare (fast iteration)',
  'gpt-image-2.6-sunburst (detailed work)',
]

async function width(locator: Locator): Promise<number> {
  return (await locator.boundingBox())?.width ?? 0
}

test('first run shows starting entries', async ({ window }) => {
  await expect(modelListEntries(window)).toHaveText(startingEntries)
})

test('upgrade shows starting entries', async ({ window, relaunch }) => {
  await saveSettings(window, sampleSettings)

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelListEntries(relaunched)).toHaveText(startingEntries)
})

test('open model menu shows entries', async ({ window }) => {
  await modelField(window).fill('my-image-model')

  await openModelMenu(window)

  await expect(window.getByRole('menuitemradio')).toHaveText(startingEntries)
  await expect(window.getByRole('menuitemradio', { checked: true })).toHaveCount(0)
  const menu = window.getByRole('menu')
  const modelInputGroup = modelField(window).locator('..')
  await expect.poll(() => width(menu)).toBeCloseTo(await width(modelInputGroup), 0)
})

test('save chosen entry keeps it after relaunch', async ({ window, relaunch }) => {
  await fillSettings(window, sampleSettings)

  await openModelMenu(window)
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

test('save typed model keeps it after relaunch', async ({ window, relaunch }) => {
  await saveSettings(window, { ...sampleSettings, model: 'my-image-model' })

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelField(relaunched)).toHaveValue('my-image-model')
})

test('add with note lists name and note', async ({ window }) => {
  await addModelListEntry(window, '  my-image-model  ', '  my note  ')

  await expect(modelListEntries(window)).toHaveText([
    ...startingEntries,
    'my-image-model (my note)',
  ])

  await expect(window.getByLabel('Model name')).toHaveValue('')
  await expect(window.getByLabel('Note (optional)')).toHaveValue('')
})

test('add without note lists only the name', async ({ window }) => {
  await addModelListEntry(window, 'my-image-model', '   ')

  await expect(modelListEntries(window)).toHaveText([...startingEntries, 'my-image-model'])
})

test('add duplicate shows an error', async ({ window }) => {
  await addModelListEntry(window, ' gpt-image-2.6-flare ')

  await expect(window.getByRole('alert')).toHaveText(
    'gpt-image-2.6-flare is already in the Model list',
  )

  await expect(modelListEntries(window)).toHaveText(startingEntries)
})

test('add entry extends the model menu and survives relaunch', async ({ window, relaunch }) => {
  await addModelListEntry(window, 'my-image-model', 'my note')
  const entries = [...startingEntries, 'my-image-model (my note)']
  await expect(modelListEntries(window)).toHaveText(entries)

  await openModelMenu(window)
  await expect(window.getByRole('menuitemradio')).toHaveText(entries)

  const { window: relaunched } = await relaunch()
  await expect(modelListEntries(relaunched)).toHaveText(entries)
})

test('remove keeps chosen model', async ({ window, relaunch }) => {
  await saveSettings(window, sampleSettings)

  await window.getByRole('button', { name: `Remove ${fakeModel}` }).click()

  const remainingEntries = ['gpt-image-2.6-sunburst (detailed work)']
  await expect(modelListEntries(window)).toHaveText(remainingEntries)
  await expect(modelField(window)).toHaveValue(fakeModel)
  await openModelMenu(window)
  await expect(window.getByRole('menuitemradio')).toHaveText(remainingEntries)

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelListEntries(relaunched)).toHaveText(remainingEntries)
  await expect(modelField(relaunched)).toHaveValue(fakeModel)
})

test('relaunch keeps an emptied list empty', async ({ window, relaunch }) => {
  await window.getByRole('button', { name: 'Remove gpt-image-2.6-flare' }).click()
  await window.getByRole('button', { name: 'Remove gpt-image-2.6-sunburst' }).click()
  await expect(modelListEntries(window)).toHaveCount(0)

  const { window: relaunched } = await relaunch()
  await expect(relaunched.getByLabel('Model name')).toBeVisible()
  await expect(modelListEntries(relaunched)).toHaveCount(0)
})
