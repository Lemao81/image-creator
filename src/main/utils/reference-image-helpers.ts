import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { referenceImageContentTypes } from '#/constants'

async function readReferenceImage(filePath: string, signal: AbortSignal): Promise<File> {
  const content = await readFile(filePath, { signal })
  const extension = path.extname(filePath).slice(1).toLowerCase()

  return new File([content], path.basename(filePath), {
    type: referenceImageContentTypes.get(extension),
  })
}

export function readReferenceImages(filePaths: string[], signal: AbortSignal): Promise<File[]> {
  return Promise.all(filePaths.map((p) => readReferenceImage(p, signal)))
}
