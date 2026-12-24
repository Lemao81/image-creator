import {
  copyFile,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  truncate,
  writeFile,
} from 'node:fs/promises'
import path from 'node:path'
import {
  fakeApiKey,
  fakeModel,
  fixtureImagePaths,
  otherSamplePrompt,
  samplePrompt,
  samplePromptSlug,
} from '../constants'
import { expect, test } from '../fixtures'
import {
  generate,
  openMainView,
  promptField,
  startHeldGeneration,
} from '../helpers/generation-helpers'
import { encodedImage } from '../helpers/image-helpers'
import { openDialogOptions } from '../helpers/open-dialog-helpers'
import { heightField, widthField } from '../helpers/output-size-helpers'
import {
  clearReferenceImagesButton,
  leftOutReferenceImageEntries,
  pickReferenceImages,
  referenceImageEntries,
  referenceImageList,
  removeReferenceImageButton,
} from '../helpers/reference-image-helpers'
import { saveDialogOptions, stubSaveDialog } from '../helpers/save-dialog-helpers'
import { chooseOption } from '../helpers/select-field-helpers'
import { closeSettings, openSettings } from '../helpers/settings-helpers'

const [candidatePath, otherCandidatePath, transparentCandidatePath] = fixtureImagePaths

const unsupportedPath = path.join(path.dirname(candidatePath), 'notes.txt')

test('open main view shows add between prompt and generate', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)

  const formControls = promptField(window)
    .or(window.getByRole('button', { name: 'Add reference images' }))
    .or(window.getByRole('button', { name: 'Generate' }))

  await expect(formControls).toHaveCount(3)
  await expect(formControls.nth(0)).toHaveAccessibleName('Prompt')
  await expect(formControls.nth(1)).toHaveAccessibleName('Add reference images')
  await expect(formControls.nth(2)).toHaveAccessibleName('Generate')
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
  await pickReferenceImages(app, window, [otherCandidatePath])
  await expect(referenceImageEntries(window)).toHaveText(['candidate.png', 'other-candidate.png'])
})

test('clear removes all reference images', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath, otherCandidatePath])
  await expect(referenceImageEntries(window)).toHaveCount(2)

  await clearReferenceImagesButton(window).click()

  await expect(referenceImageList(window)).toBeHidden()
  await expect(clearReferenceImagesButton(window)).toBeHidden()
})

test('remove sends only the remaining images in order', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [
    otherCandidatePath,
    candidatePath,
    transparentCandidatePath,
  ])

  await removeReferenceImageButton(window, 'candidate.png').click()

  await expect(referenceImageEntries(window)).toHaveText([
    'other-candidate.png',
    'transparent-candidate.png',
  ])

  await expect(referenceImageList(window)).toHaveCSS('list-style-type', 'decimal')

  await generate(window, samplePrompt)

  const sentFilenames = fakeImageApi.generationRequests.map((r) => r.files.map((f) => f.filename))
  expect(sentFilenames).toEqual([['other-candidate.png', 'transparent-candidate.png']])
})

test('remove tells files with the same name apart', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const sameNamePath = path.join(userDataDir, 'candidate.png')
  await copyFile(otherCandidatePath, sameNamePath)
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath, sameNamePath])

  await removeReferenceImageButton(window, 'candidate.png').first().click()
  await expect(referenceImageEntries(window)).toHaveText(['candidate.png'])
  await window.getByText('candidate.png', { exact: true }).hover()

  await expect(window.getByText(sameNamePath, { exact: true })).toBeVisible()
})

test('remove last image hides the list', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])

  await removeReferenceImageButton(window, 'candidate.png').click()

  await expect(referenceImageList(window)).toBeHidden()
  await expect(clearReferenceImagesButton(window)).toBeHidden()
})

test('hint names each left-out file with its reason', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const tooLargePath = path.join(userDataDir, 'poster.png')
  await writeFile(tooLargePath, '')
  await truncate(tooLargePath, 50_000_000)
  await openMainView(window, fakeImageApi)

  await pickReferenceImages(app, window, [
    unsupportedPath,
    otherCandidatePath,
    tooLargePath,
    candidatePath,
  ])

  await expect(leftOutReferenceImageEntries(window)).toHaveText([
    'notes.txt: not a PNG, JPEG or WebP file',
    'poster.png: 50 MB or larger',
  ])

  await expect(referenceImageEntries(window)).toHaveText(['other-candidate.png', 'candidate.png'])
})

test('pick beyond 16 images names the extra file', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const filenames = Array.from({ length: 17 }, (_, index) => `reference-${index + 1}.png`)
  const filePaths = filenames.map((f) => path.join(userDataDir, f))
  await Promise.all(filePaths.map((p) => copyFile(candidatePath, p)))
  await openMainView(window, fakeImageApi)

  await pickReferenceImages(app, window, filePaths)

  await expect(leftOutReferenceImageEntries(window)).toHaveText([
    'reference-17.png: limit of 16 Reference images reached',
  ])

  await expect(referenceImageEntries(window)).toHaveText(filenames.slice(0, 16))
})

test('next pick hides the hint', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [unsupportedPath])
  await expect(leftOutReferenceImageEntries(window)).toHaveCount(1)

  await pickReferenceImages(app, window, [candidatePath])

  await expect(referenceImageEntries(window)).toHaveText(['candidate.png'])
  await expect(leftOutReferenceImageEntries(window)).toHaveCount(0)
})

test('cancelled pick and settings visit keep the hint', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [unsupportedPath])
  await expect(leftOutReferenceImageEntries(window)).toHaveCount(1)

  await pickReferenceImages(app, window, [])
  await openSettings(window)
  await closeSettings(window)

  await expect(leftOutReferenceImageEntries(window)).toHaveText([
    'notes.txt: not a PNG, JPEG or WebP file',
  ])
})

test('clear hides the hint but remove keeps it', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath, otherCandidatePath, unsupportedPath])

  await removeReferenceImageButton(window, 'candidate.png').click()
  await expect(referenceImageEntries(window)).toHaveText(['other-candidate.png'])
  await expect(leftOutReferenceImageEntries(window)).toHaveCount(1)

  await clearReferenceImagesButton(window).click()
  await expect(referenceImageList(window)).toBeHidden()
  await expect(leftOutReferenceImageEntries(window)).toHaveCount(0)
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

test('add opens in the last picked folder', async ({ app, window, fakeImageApi, userDataDir }) => {
  const otherFolder = await mkdtemp(path.join(userDataDir, 'references-'))
  const otherFolderImagePath = path.join(otherFolder, 'reference.png')
  await copyFile(candidatePath, otherFolderImagePath)
  await openMainView(window, fakeImageApi)

  await pickReferenceImages(app, window, [candidatePath])
  expect((await openDialogOptions(app))?.defaultPath).toBeUndefined()
  await expect(referenceImageEntries(window)).toHaveCount(1)

  await pickReferenceImages(app, window, [otherFolderImagePath])
  expect(await openDialogOptions(app)).toMatchObject({ defaultPath: path.dirname(candidatePath) })
  await expect(referenceImageEntries(window)).toHaveCount(2)

  await pickReferenceImages(app, window, [])
  expect(await openDialogOptions(app)).toMatchObject({ defaultPath: otherFolder })
})

test('cancelled pick keeps the remembered folder', async ({
  app,
  window,
  fakeImageApi,
  relaunch,
}) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])
  await expect(referenceImageEntries(window)).toHaveCount(1)

  await pickReferenceImages(app, window, [])
  const relaunched = await relaunch()
  await pickReferenceImages(relaunched.app, relaunched.window, [])

  expect(await openDialogOptions(relaunched.app)).toMatchObject({
    defaultPath: path.dirname(candidatePath),
  })
})

test('failed folder write still lists the files', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  await openMainView(window, fakeImageApi)
  await mkdir(path.join(userDataDir, 'settings.json.tmp'))

  await pickReferenceImages(app, window, [candidatePath])

  await expect(referenceImageEntries(window)).toHaveText(['candidate.png'])
})

test('relaunch restores the picked folder', async ({ app, window, fakeImageApi, relaunch }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])
  await expect(referenceImageEntries(window)).toHaveCount(1)

  const relaunched = await relaunch()
  await pickReferenceImages(relaunched.app, relaunched.window, [])

  expect(await openDialogOptions(relaunched.app)).toMatchObject({
    defaultPath: path.dirname(candidatePath),
  })
})

test('picked folder and save folder stay independent', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const saveFolder = await mkdtemp(path.join(userDataDir, 'outputs-'))
  await stubSaveDialog(app, path.join(saveFolder, 'first.png'))
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])
  await generate(window, samplePrompt)
  await window.getByRole('button', { name: 'Accept' }).click()
  await expect.poll(() => readdir(saveFolder)).toEqual(['first.png'])

  await pickReferenceImages(app, window, [otherCandidatePath])
  expect(await openDialogOptions(app)).toMatchObject({ defaultPath: path.dirname(candidatePath) })
  await expect(referenceImageEntries(window)).toHaveCount(2)

  await stubSaveDialog(app, undefined)
  await window.getByRole('button', { name: 'Accept' }).click()
  await expect
    .poll(() => saveDialogOptions(app))
    .toMatchObject({
      defaultPath: path.join(saveFolder, `${samplePromptSlug}.png`),
    })
})

test('generate sends the files to the edit endpoint', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const jpegPath = path.join(userDataDir, 'Füchse im Schnee.JPG')
  const webpPath = path.join(userDataDir, 'lighthouse.webp')
  const jpeg = await encodedImage(candidatePath, (i) => i.jpeg())
  const webp = await encodedImage(candidatePath, (i) => i.webp())
  const png = await readFile(otherCandidatePath)
  await writeFile(jpegPath, jpeg)
  await writeFile(webpPath, webp)
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [webpPath, otherCandidatePath, jpegPath])

  await generate(window, samplePrompt)

  expect(fakeImageApi.generationRequests).toEqual([
    {
      endpoint: '/images/edits',
      authorization: `Bearer ${fakeApiKey}`,
      body: {
        model: fakeModel,
        prompt: samplePrompt,
        n: '1',
        size: '1024x1024',
      },
      files: [
        {
          field: 'image[]',
          filename: 'lighthouse.webp',
          contentType: 'image/webp',
          content: webp,
        },
        {
          field: 'image[]',
          filename: 'other-candidate.png',
          contentType: 'image/png',
          content: png,
        },
        {
          field: 'image[]',
          filename: 'Füchse im Schnee.JPG',
          contentType: 'image/jpeg',
          content: jpeg,
        },
      ],
    },
  ])
})

test('clear returns to the generation endpoint', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])
  await clearReferenceImagesButton(window).click()

  await generate(window, samplePrompt)

  expect(fakeImageApi.generationRequests).toEqual([
    {
      endpoint: '/images/generations',
      authorization: `Bearer ${fakeApiKey}`,
      body: {
        model: fakeModel,
        prompt: samplePrompt,
        n: 1,
        size: '1024x1024',
      },
      files: [],
    },
  ])
})

test('edit endpoint receives the chosen settings', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])
  await widthField(window).fill('1920')
  await heightField(window).fill('1080')
  await chooseOption(window, 'Quality', 'Extra high')
  await window.getByRole('checkbox', { name: 'Transparent background' }).check()

  await generate(window, samplePrompt)

  expect(fakeImageApi.generationRequests).toMatchObject([
    {
      endpoint: '/images/edits',
      body: {
        size: '1936x1088',
        quality: 'xhigh',
        background: 'transparent',
      },
    },
  ])
})

test('edit response shows the cost estimate', async ({ app, window, fakeImageApi }) => {
  fakeImageApi.serveTokenUsage({
    textInput: 1200,
    imageInput: 500,
    imageOutput: 4000,
  })

  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])

  await generate(window, samplePrompt)

  await expect(window.getByText('≈ $0.130')).toBeVisible()
})

test('edit endpoint error shows the api message', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])
  fakeImageApi.failNextGeneration(400, 'Invalid image file')

  await promptField(window).fill(samplePrompt)
  await window.getByRole('button', { name: 'Generate' }).click()

  const banner = window.getByRole('alert')
  await expect(banner).toContainText('Generation failed')
  await expect(banner).toContainText('400: Invalid image file')
  await expect(referenceImageEntries(window)).toHaveText(['candidate.png'])
})

test('cancel aborts the edit request', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])
  const release = await startHeldGeneration(window, fakeImageApi, samplePrompt)
  await expect.poll(() => fakeImageApi.generationRequests).toHaveLength(1)

  await window.getByRole('button', { name: 'Cancel' }).click()

  await expect(window.getByRole('status')).toBeHidden()
  await expect
    .poll(() => fakeImageApi.abortedGenerationRequests)
    .toMatchObject([{ endpoint: '/images/edits', body: { prompt: samplePrompt } }])

  release()

  await expect(window.getByText('No Candidate yet')).toBeVisible()
})

test('changed file is sent with its new content', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const filePath = path.join(userDataDir, 'reference.png')
  await copyFile(candidatePath, filePath)
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [filePath])
  await generate(window, samplePrompt)

  await copyFile(otherCandidatePath, filePath)
  await generate(window, otherSamplePrompt)

  const originalContent = await readFile(candidatePath)
  const changedContent = await readFile(otherCandidatePath)
  const sentContents = fakeImageApi.generationRequests.map((r) => r.files[0].content)
  expect(sentContents).toEqual([originalContent, changedContent])
})

test('missing file fails the generation by name', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const filePath = path.join(userDataDir, 'lighthouse.png')
  await copyFile(candidatePath, filePath)
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [otherCandidatePath, filePath])
  await rm(filePath)

  await promptField(window).fill(samplePrompt)
  await window.getByRole('button', { name: 'Generate' }).click()

  const banner = window.getByRole('alert')
  await expect(banner).toContainText('Generation failed')
  await expect(banner).toContainText('Reference image "lighthouse.png" cannot be read')
  await expect(referenceImageEntries(window)).toHaveText(['other-candidate.png', 'lighthouse.png'])
  expect(fakeImageApi.generationRequests).toEqual([])
})

test('pick during a generation affects only the next', async ({ app, window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await pickReferenceImages(app, window, [candidatePath])
  const release = await startHeldGeneration(window, fakeImageApi, samplePrompt)

  await pickReferenceImages(app, window, [otherCandidatePath])
  await expect(referenceImageEntries(window)).toHaveCount(2)
  release()
  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()
  await generate(window, otherSamplePrompt)

  const sentFilenames = fakeImageApi.generationRequests.map((r) => r.files.map((f) => f.filename))
  expect(sentFilenames).toEqual([['candidate.png'], ['candidate.png', 'other-candidate.png']])
})
