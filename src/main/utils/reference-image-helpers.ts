import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { referenceImageContentTypes } from '#/constants'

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

export function readReferenceImages(filePaths: string[], signal: AbortSignal): Promise<File[]> {
  return Promise.all(filePaths.map((p) => readReferenceImage(p, signal)))
}
