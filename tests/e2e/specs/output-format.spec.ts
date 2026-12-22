import path from 'node:path'
import type { Locator, Page } from '@playwright/test'
import type { Sharp } from 'sharp'
import {
  fixtureImagePaths,
  samplePrompt,
  samplePromptSlug,
  transparentImagePath,
} from '../constants'
import { expect, test } from '../fixtures'
import { generate, openMainView } from '../helpers/generation-helpers'
import {
  encodedImage,
  fileBytes,
  icoEntries,
  imageInfo,
  imagePixels,
  pixelAt,
} from '../helpers/image-helpers'
import { heightField, widthField } from '../helpers/output-size-helpers'
import { saveDialogOptions, stubSaveDialog } from '../helpers/save-dialog-helpers'
import { chooseOption } from '../helpers/select-field-helpers'
import { storedSetting } from '../helpers/settings-helpers'

function formatField(window: Page): Locator {
  return window.getByRole('combobox', { name: 'Output format' })
}

function losslessField(window: Page): Locator {
  return window.getByRole('checkbox', { name: 'Lossless' })
}

function encodeJpeg(image: Sharp): Sharp {
  return image.flatten({ background: '#ffffff' }).jpeg({ quality: 90 })
}

function encodeLossyWebp(image: Sharp): Sharp {
  return image.webp({ quality: 90, smartSubsample: true })
}

test('open output format lists the formats', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await expect(formatField(window)).toContainText('PNG')

  await formatField(window).click()

  await expect(window.getByRole('option')).toHaveText(['PNG', 'JPEG', 'WebP', 'ICO'])
})

for (const [label, format, extension] of [
  ['PNG', 'png', 'png'],
  ['JPEG', 'jpeg', 'jpg'],
  ['WebP', 'webp', 'webp'],
]) {
  test(`accept writes ${label}`, async ({ app, window, fakeImageApi, userDataDir }) => {
    const filePath = path.join(userDataDir, `accepted.${extension}`)
    await stubSaveDialog(app, filePath)
    await openMainView(window, fakeImageApi)
    await generate(window, samplePrompt)
    await chooseOption(window, 'Output format', label)

    await window.getByRole('button', { name: 'Accept' }).click()

    await expect
      .poll(() => imageInfo(filePath))
      .toEqual({
        format,
        width: 1024,
        height: 1024,
      })

    expect(await saveDialogOptions(app)).toMatchObject({
      defaultPath: `${samplePromptSlug}.${extension}`,
      filters: [{ extensions: [extension] }],
    })
  })
}

test('accept as jpeg flattens transparency', async ({ app, window, fakeImageApi, userDataDir }) => {
  const filePath = path.join(userDataDir, 'accepted.jpg')
  await stubSaveDialog(app, filePath)
  fakeImageApi.serveTransparentImages()
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await chooseOption(window, 'Output format', 'JPEG')

  await window.getByRole('button', { name: 'Accept' }).click()

  await expect.poll(() => imageInfo(filePath)).toMatchObject({ format: 'jpeg' })
  const [red, green, blue] = await pixelAt(filePath, 512, 512)
  const corner = await pixelAt(filePath, 16, 16)
  expect(Math.min(...corner)).toBeGreaterThanOrEqual(250)
  expect(Math.max(red, green)).toBeLessThan(120)
  expect(blue).toBeGreaterThan(160)
})

for (const [label, extension, encode] of [
  ['JPEG', 'jpg', encodeJpeg],
  ['WebP', 'webp', encodeLossyWebp],
] as const) {
  for (const transparent of [false, true]) {
    test(`accept encodes ${transparent ? 'transparent ' : ''}${label} at quality 90`, async ({
      app,
      window,
      fakeImageApi,
      userDataDir,
    }) => {
      const filePath = path.join(userDataDir, `accepted.${extension}`)
      await stubSaveDialog(app, filePath)
      if (transparent) {
        fakeImageApi.serveTransparentImages()
      }

      await openMainView(window, fakeImageApi)
      await generate(window, samplePrompt)
      await chooseOption(window, 'Output format', label)

      await window.getByRole('button', { name: 'Accept' }).click()

      const expected = await encodedImage(
        transparent ? transparentImagePath : fixtureImagePaths[0],
        encode,
      )

      await expect.poll(() => fileBytes(filePath)).toEqual(expected)
    })
  }
}

test('lossless is enabled only for webp', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await expect(losslessField(window)).not.toBeChecked()
  await expect(losslessField(window)).toBeDisabled()

  await chooseOption(window, 'Output format', 'WebP')
  await expect(losslessField(window)).toBeEnabled()
  await losslessField(window).check()

  for (const label of ['PNG', 'JPEG', 'ICO']) {
    await chooseOption(window, 'Output format', label)
    await expect(losslessField(window)).toBeDisabled()
    await expect(losslessField(window)).toBeChecked()
  }

  await chooseOption(window, 'Output format', 'WebP')
  await expect(losslessField(window)).toBeEnabled()
  await expect(losslessField(window)).toBeChecked()
})

test('accept writes transparent lossless webp', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const filePath = path.join(userDataDir, 'accepted.webp')
  const expected = await imagePixels(transparentImagePath)
  await stubSaveDialog(app, filePath)
  fakeImageApi.serveTransparentImages()
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await chooseOption(window, 'Output format', 'WebP')
  await losslessField(window).check()

  await window.getByRole('button', { name: 'Accept' }).click()

  await expect.poll(() => imagePixels(filePath)).toEqual(expected)
  expect(await imageInfo(filePath)).toMatchObject({ format: 'webp' })
})

test('accept one candidate lossy then lossless', async ({
  app,
  window,
  fakeImageApi,
  userDataDir,
}) => {
  const lossyPath = path.join(userDataDir, 'lossy.webp')
  const losslessPath = path.join(userDataDir, 'lossless.webp')
  const expectedLossy = await encodedImage(fixtureImagePaths[0], encodeLossyWebp)
  const expectedPixels = await imagePixels(fixtureImagePaths[0])
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await chooseOption(window, 'Output format', 'WebP')

  await stubSaveDialog(app, lossyPath)
  await window.getByRole('button', { name: 'Accept' }).click()
  await expect.poll(() => fileBytes(lossyPath)).toEqual(expectedLossy)

  await losslessField(window).check()
  await stubSaveDialog(app, losslessPath)
  await window.getByRole('button', { name: 'Accept' }).click()
  await expect.poll(() => imagePixels(losslessPath)).toEqual(expectedPixels)
  expect(await imageInfo(losslessPath)).toMatchObject({ format: 'webp' })
})

for (const [label, extension] of [
  ['PNG', 'png'],
  ['JPEG', 'jpg'],
  ['ICO', 'ico'],
]) {
  test(`ticked lossless leaves ${label} unchanged`, async ({
    app,
    window,
    fakeImageApi,
    userDataDir,
  }) => {
    const untickedPath = path.join(userDataDir, `unticked.${extension}`)
    const tickedPath = path.join(userDataDir, `ticked.${extension}`)
    await openMainView(window, fakeImageApi)
    await generate(window, samplePrompt)
    await chooseOption(window, 'Output format', label)
    await stubSaveDialog(app, untickedPath)
    await window.getByRole('button', { name: 'Accept' }).click()
    await expect.poll(() => fileBytes(untickedPath)).not.toBeNull()

    await chooseOption(window, 'Output format', 'WebP')
    await losslessField(window).check()
    await chooseOption(window, 'Output format', label)
    await stubSaveDialog(app, tickedPath)
    await window.getByRole('button', { name: 'Accept' }).click()

    const unticked = await fileBytes(untickedPath)
    await expect.poll(() => fileBytes(tickedPath)).toEqual(unticked)
  })
}

test('choose jpeg for a transparent candidate shows the hint', async ({ window, fakeImageApi }) => {
  const hint = window.getByText('JPEG has no transparency')
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await chooseOption(window, 'Output format', 'JPEG')
  await expect(hint).toBeHidden()

  fakeImageApi.serveTransparentImages()
  await generate(window, 'A glass marble on nothing')
  await expect(hint).toBeVisible()

  await chooseOption(window, 'Output format', 'PNG')
  await expect(hint).toBeHidden()

  await chooseOption(window, 'Output format', 'JPEG')
  await window.keyboard.press('ArrowLeft')
  await expect(window.getByRole('img', { name: samplePrompt })).toBeVisible()
  await expect(hint).toBeHidden()
})

test('choose ico clamps the output size', async ({ window, fakeImageApi, userDataDir }) => {
  await openMainView(window, fakeImageApi)
  await widthField(window).fill('1024')
  await heightField(window).fill('512')

  await chooseOption(window, 'Output format', 'ICO')

  await expect(widthField(window)).toHaveValue('256')
  await expect(heightField(window)).toHaveValue('256')
  await expect
    .poll(() => storedSetting(userDataDir, 'outputSize'))
    .toEqual({ width: 256, height: 256 })
})

test('choose ico keeps a small width', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await widthField(window).fill('128')
  await heightField(window).fill('64')

  await chooseOption(window, 'Output format', 'ICO')

  await expect(widthField(window)).toHaveValue('128')
  await expect(heightField(window)).toHaveValue('128')
})

test('choose ico locks the height', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await chooseOption(window, 'Output format', 'ICO')
  await expect(heightField(window)).toBeDisabled()
  await expect(window.getByRole('button', { name: 'Height presets' })).toBeDisabled()

  await widthField(window).fill('48')
  await expect(heightField(window)).toHaveValue('48')

  await chooseOption(window, 'Output format', 'PNG')
  await expect(heightField(window)).toBeEnabled()
})

test('enter width above the ico limit blocks accept', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  await generate(window, samplePrompt)
  await chooseOption(window, 'Output format', 'ICO')

  await widthField(window).fill('257')
  await expect(widthField(window)).toHaveAttribute('aria-invalid', 'true')
  await expect(window.getByRole('alert')).toHaveText('Enter a whole number from 1 to 256')
  await expect(window.getByRole('button', { name: 'Accept' })).toBeDisabled()

  await window.getByRole('button', { name: 'Width presets' }).click()
  await expect(window.getByRole('menuitemradio')).toHaveText(['16', '32', '48', '64', '128', '256'])
  await window.getByRole('menuitemradio', { name: '256' }).click()
  await expect(window.getByRole('alert')).toBeHidden()
  await expect(window.getByRole('button', { name: 'Accept' })).toBeEnabled()
})

for (const [width, sizes] of [
  ['256', [16, 32, 48, 256]],
  ['100', [16, 32, 48, 100]],
  ['16', [16]],
] as const) {
  test(`accept writes ICO at ${width}`, async ({ app, window, fakeImageApi, userDataDir }) => {
    const filePath = path.join(userDataDir, 'accepted.ico')
    await stubSaveDialog(app, filePath)
    await openMainView(window, fakeImageApi)
    await generate(window, samplePrompt)
    await chooseOption(window, 'Output format', 'ICO')
    await widthField(window).fill(width)

    await window.getByRole('button', { name: 'Accept' }).click()

    await expect
      .poll(() => icoEntries(filePath))
      .toEqual(
        sizes.map((size) => ({
          size,
          format: 'png',
          width: size,
          height: size,
        })),
      )

    expect(await saveDialogOptions(app)).toMatchObject({
      defaultPath: `${samplePromptSlug}.ico`,
      filters: [{ extensions: ['ico'] }],
    })
  })
}

test('relaunch restores the output format', async ({
  window,
  fakeImageApi,
  userDataDir,
  relaunch,
}) => {
  await openMainView(window, fakeImageApi)
  await chooseOption(window, 'Output format', 'WebP')
  await expect.poll(() => storedSetting(userDataDir, 'outputFormat')).toBe('webp')

  const { window: relaunched } = await relaunch()
  await expect(formatField(relaunched)).toContainText('WebP')
})

test('relaunch restores lossless', async ({ window, fakeImageApi, userDataDir, relaunch }) => {
  await openMainView(window, fakeImageApi)
  await chooseOption(window, 'Output format', 'WebP')
  await losslessField(window).check()
  await expect.poll(() => storedSetting(userDataDir, 'lossless')).toBe(true)

  const { window: relaunched } = await relaunch()
  await expect(losslessField(relaunched)).toBeChecked()
  await expect(losslessField(relaunched)).toBeEnabled()
})
