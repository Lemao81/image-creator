import type { Locator } from '@playwright/test'
import { fakeModel } from './fake-image-api'
import { expect, test } from './fixtures'
import {
  addModelListEntry,
  fillSettings,
  modelField,
  modelListEntries,
  openSettings,
  sampleSettings,
  saveSettings,
} from './settings-helpers'

const startingEntries = [
  'gpt-image-2.6-flare (fast iteration)',
  'gpt-image-2.6-sunburst (detailed work)',
]

async function width(locator: Locator): Promise<number> {
  return (await locator.boundingBox())?.width ?? 0
}

test('starting entries', async ({ window }) => {
  await expect(modelListEntries(window)).toHaveText(startingEntries)
})

test('starting entries after upgrade', async ({ window, relaunch }) => {
  await saveSettings(window, sampleSettings)

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelListEntries(relaunched)).toHaveText(startingEntries)
})

test('model field offers entries', async ({ window }) => {
  await modelField(window).fill('my-image-model')

  await window.getByRole('button', { name: 'Choose model' }).click()

  await expect(window.getByRole('menuitemradio')).toHaveText(startingEntries)
  await expect(window.getByRole('menuitemradio', { checked: true })).toHaveCount(0)
  const menu = window.getByRole('menu')
  const modelInputGroup = modelField(window).locator('..')
  await expect.poll(() => width(menu)).toBeCloseTo(await width(modelInputGroup), 0)
})

test('chosen entry saved', async ({ window, relaunch }) => {
  await fillSettings(window, sampleSettings)

  await window.getByRole('button', { name: 'Choose model' }).click()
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

test('typed model saved', async ({ window, relaunch }) => {
  await saveSettings(window, { ...sampleSettings, model: 'my-image-model' })

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelField(relaunched)).toHaveValue('my-image-model')
})

test('add with note', async ({ window }) => {
  await addModelListEntry(window, '  my-image-model  ', '  my note  ')

  await expect(modelListEntries(window)).toHaveText([
    ...startingEntries,
    'my-image-model (my note)',
  ])

  await expect(window.getByLabel('Model name')).toHaveValue('')
  await expect(window.getByLabel('Note (optional)')).toHaveValue('')
})

test('add without note', async ({ window }) => {
  await addModelListEntry(window, 'my-image-model', '   ')

  await expect(modelListEntries(window)).toHaveText([...startingEntries, 'my-image-model'])
})

test('duplicate refused', async ({ window }) => {
  await addModelListEntry(window, ' gpt-image-2.6-flare ')

  await expect(window.getByRole('alert')).toHaveText(
    'gpt-image-2.6-flare is already in the Model list',
  )

  await expect(modelListEntries(window)).toHaveText(startingEntries)
})

test('added entry offered and restored', async ({ window, relaunch }) => {
  await addModelListEntry(window, 'my-image-model', 'my note')
  const entries = [...startingEntries, 'my-image-model (my note)']
  await expect(modelListEntries(window)).toHaveText(entries)

  await window.getByRole('button', { name: 'Choose model' }).click()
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
  await window.getByRole('button', { name: 'Choose model' }).click()
  await expect(window.getByRole('menuitemradio')).toHaveText(remainingEntries)

  const { window: relaunched } = await relaunch()
  await openSettings(relaunched)
  await expect(modelListEntries(relaunched)).toHaveText(remainingEntries)
  await expect(modelField(relaunched)).toHaveValue(fakeModel)
})

test('emptied list restored', async ({ window, relaunch }) => {
  await window.getByRole('button', { name: 'Remove gpt-image-2.6-flare' }).click()
  await window.getByRole('button', { name: 'Remove gpt-image-2.6-sunburst' }).click()
  await expect(modelListEntries(window)).toHaveCount(0)

  const { window: relaunched } = await relaunch()
  await expect(relaunched.getByLabel('Model name')).toBeVisible()
  await expect(modelListEntries(relaunched)).toHaveCount(0)
})
