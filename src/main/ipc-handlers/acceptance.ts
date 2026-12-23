import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { type BrowserWindow, dialog, type SaveDialogOptions } from 'electron'
import sharp, { type Sharp } from 'sharp'
import { compressionQuality, outputFormatFiles } from '#/constants'
import { filenameSlug } from '#/utils/helpers'
import { icoFile, icoSizes } from '#/utils/ico-helpers'
import type { AcceptRequest, Candidate, OutputFormat, OutputSize } from '~/types'
import { loadSaveFolder, storeSaveFolder } from './settings-store'

function resized(candidate: Candidate, outputSize: OutputSize): Sharp {
  return sharp(candidate.image).resize(outputSize.width, outputSize.height, {
    fit: 'cover',
    position: 'centre',
  })
}

function encode(
  image: Sharp,
  outputFormat: Exclude<OutputFormat, 'ico'>,
  lossless: boolean,
): Sharp {
  switch (outputFormat) {
    case 'png':
      return image.png()
    case 'jpeg':
      return image.flatten({ background: '#ffffff' }).jpeg({ quality: compressionQuality })
    case 'webp':
      return image.webp(
        lossless
          ? { lossless: true, exact: true }
          : { quality: compressionQuality, smartSubsample: true },
      )
  }
}

async function icoImage(candidate: Candidate, outputSize: number): Promise<Buffer> {
  const images = await Promise.all(
    icoSizes(outputSize).map(async (size) => ({
      size,
      png: await resized(candidate, { width: size, height: size }).png().toBuffer(),
    })),
  )

  return icoFile(images)
}

function outputImage({
  candidate,
  outputSize,
  outputFormat,
  lossless,
}: AcceptRequest): Promise<Buffer> {
  if (outputFormat === 'ico') {
    return icoImage(candidate, outputSize.width)
  }

  return encode(resized(candidate, outputSize), outputFormat, lossless).toBuffer()
}

export async function accept(window: BrowserWindow | null, request: AcceptRequest): Promise<void> {
  const { extension, filterName } = outputFormatFiles[request.outputFormat]
  const filename = `${filenameSlug(request.candidate.prompt)}.${extension}`
  const saveFolder = await loadSaveFolder()
  const options: SaveDialogOptions = {
    defaultPath: saveFolder ? path.join(saveFolder, filename) : filename,
    filters: [{ name: filterName, extensions: [extension] }],
  }

  const { canceled, filePath } = window
    ? await dialog.showSaveDialog(window, options)
    : await dialog.showSaveDialog(options)

  if (canceled) {
    return
  }

  await storeSaveFolder(path.dirname(filePath)).catch(console.error)
  const output = await outputImage(request)
  await writeFile(filePath, output)
}
