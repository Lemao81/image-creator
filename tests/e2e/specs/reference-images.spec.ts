import { fixtureImagePaths, otherSamplePrompt, samplePrompt } from '../constants'
import { expect, test } from '../fixtures'
import { generate, openMainView, promptField } from '../helpers/generation-helpers'
import { openDialogOptions } from '../helpers/open-dialog-helpers'
import {
  clearReferenceImagesButton,
  pickReferenceImages,
  referenceImageEntries,
  referenceImageList,
} from '../helpers/reference-image-helpers'
import { closeSettings, openSettings } from '../helpers/settings-helpers'

const [candidatePath, otherCandidatePath, transparentCandidatePath] = fixtureImagePaths

test('open main view shows add before generate', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)

  const formButtons = window.locator('form').getByRole('button')

  await expect(formButtons).toContainText(['Add reference images', 'Generate'])
  await expect(referenceImageList(window)).toBeHidden()
  await expect(clearReferenceImagesButton(window)).toBeHidden()
})

test('pick lists the filenames numbered in order', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)

  await pickReferenceImages(app, window, [otherCandidatePath, candidatePath])

  await expect(referenceImageEntries(window)).toHaveText(['other-candidate.png', 'candidate.png'])
  await expect(referenceImageList(window)).toHaveCSS('list-style-type', 'decimal')
  await expect(clearReferenceImagesButton(window)).toBeVisible()
  expect(await openDialogOptions(app)).toMatchObject({
    properties: ['openFile', 'multiSelections'],
    filters: [{ extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
  })
})

test('hover filename shows the full path', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])

  await window.getByText('candidate.png', { exact: true }).hover()

  await expect(window.getByText(candidatePath, { exact: true })).toBeVisible()
})

test('later pick appends only new files', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [otherCandidatePath, candidatePath])

  await pickReferenceImages(app, window, [candidatePath, transparentCandidatePath])

  await expect(referenceImageEntries(window)).toHaveText([
    'other-candidate.png',
    'candidate.png',
    'transparent-candidate.png',
  ])
})

test('cancelled pick changes nothing', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [])
  await expect(referenceImageList(window)).toBeHidden()

  await pickReferenceImages(app, window, [candidatePath])
  await expect(referenceImageEntries(window)).toHaveText(['candidate.png'])

  await pickReferenceImages(app, window, [])
  await expect(referenceImageEntries(window)).toHaveText(['candidate.png'])
})

test('clear removes all reference images', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath, otherCandidatePath])
  await expect(referenceImageEntries(window)).toHaveCount(2)

  await clearReferenceImagesButton(window).click()

  await expect(referenceImageList(window)).toBeHidden()
  await expect(clearReferenceImagesButton(window)).toBeHidden()
})

test('generation and prompt reuse keep the reference images', async ({
  app,
  window,
  fakeImageApi,
}) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath, otherCandidatePath])

  await generate(window, samplePrompt)
  await expect(referenceImageEntries(window)).toHaveText(['candidate.png', 'other-candidate.png'])

  await promptField(window).fill(otherSamplePrompt)
  await window.getByRole('button', { name: 'Use this prompt' }).click()
  await expect(promptField(window)).toHaveValue(samplePrompt)
  await expect(referenceImageEntries(window)).toHaveText(['candidate.png', 'other-candidate.png'])
})

test('settings visit keeps the reference images', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath, otherCandidatePath])
  await expect(referenceImageEntries(window)).toHaveCount(2)

  await openSettings(window)
  await closeSettings(window)

  await expect(referenceImageEntries(window)).toHaveText(['candidate.png', 'other-candidate.png'])
})

test('relaunch forgets the reference images', async ({ app, window, fakeImageApi, relaunch }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])
  await expect(referenceImageEntries(window)).toHaveCount(1)

  const { window: relaunched } = await relaunch()

  await expect(relaunched.getByRole('button', { name: 'Add reference images' })).toBeVisible()
  await expect(referenceImageList(relaunched)).toBeHidden()
})
