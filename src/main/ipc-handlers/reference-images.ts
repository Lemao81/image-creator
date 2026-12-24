import path from 'node:path'
import { type BrowserWindow, dialog, type OpenDialogOptions } from 'electron'
import { withFileSizes } from '#/utils/reference-image-helpers'
import { referenceImageContentTypes } from '~/constants'
import type { PickedReferenceImage } from '~/types'
import { loadReferenceImageFolder, storeReferenceImageFolder } from './settings-store'

export async function pickReferenceImages(
  window: BrowserWindow | null,
): Promise<PickedReferenceImage[]> {
  const referenceImageFolder = await loadReferenceImageFolder()
  const options: OpenDialogOptions = {
    defaultPath: referenceImageFolder,
    properties: ['openFile', 'multiSelections'],
    filters: [
      {
        name: 'PNG, JPEG and WebP images',
        extensions: [...referenceImageContentTypes.keys()],
      },
    ],
  }

  const { canceled, filePaths } = window
    ? await dialog.showOpenDialog(window, options)
    : await dialog.showOpenDialog(options)

  if (canceled) {
    return []
  }

  await storeReferenceImageFolder(path.dirname(filePaths[0])).catch(console.error)

  return withFileSizes(filePaths)
}
