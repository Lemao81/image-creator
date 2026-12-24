import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { referenceImageContentTypes } from '~/constants'
import type { PickedFile } from '~/types'

async function readReferenceImage(filePath: string, signal: AbortSignal): Promise<File> {
  const filename = path.basename(filePath)
  const extension = path.extname(filePath).slice(1).toLowerCase()

  try {
    const content = await readFile(filePath, { signal })

    return new File([content], filename, { type: referenceImageContentTypes.get(extension) })
  } catch (error) {
    throw new Error(`Reference image "${filename}" cannot be read`, { cause: error })
  }
}

async function withFileSize(filePath: string): Promise<PickedFile> {
  try {
    const { size } = await stat(filePath)

    return { filePath, size }
  } catch {
    return { filePath, size: null }
  }
}

export function withFileSizes(filePaths: string[]): Promise<PickedFile[]> {
  return Promise.all(filePaths.map(withFileSize))
}

export function readReferenceImages(filePaths: string[], signal: AbortSignal): Promise<File[]> {
  return Promise.all(filePaths.map((filePath) => readReferenceImage(filePath, signal)))
}
