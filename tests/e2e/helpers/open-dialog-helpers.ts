import type { ElectronApplication } from '@playwright/test'
import type { OpenDialogOptions } from 'electron'

export async function stubOpenDialog(app: ElectronApplication, filePaths: string[]): Promise<void> {
  await app.evaluate(({ dialog }, chosenPaths) => {
    Object.assign(globalThis, { openDialogOptions: undefined })
    dialog.showOpenDialog = async (...args: unknown[]) => {
      Object.assign(globalThis, { openDialogOptions: args.at(-1) })

      return { canceled: chosenPaths.length === 0, filePaths: chosenPaths }
    }
  }, filePaths)
}

export function openDialogOptions(
  app: ElectronApplication,
): Promise<OpenDialogOptions | undefined> {
  return app.evaluate(
    () => (globalThis as { openDialogOptions?: OpenDialogOptions }).openDialogOptions,
  )
}
