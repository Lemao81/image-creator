import { type BrowserWindow, dialog, type OpenDialogOptions } from 'electron'
import { referenceImageContentTypes } from '#/constants'

export async function pickReferenceImages(window: BrowserWindow | null): Promise<string[]> {
  const options: OpenDialogOptions = {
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

  return canceled ? [] : filePaths
}
