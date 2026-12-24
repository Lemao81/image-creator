import type { ElectronApplication, Locator, Page } from '@playwright/test'
import { expect } from '../fixtures'
import { openDialogOptions, stubOpenDialog } from './open-dialog-helpers'

export function referenceImageList(window: Page): Locator {
  return window.getByRole('list', { name: 'Reference images' })
}

export function referenceImageEntries(window: Page): Locator {
  return referenceImageList(window).getByRole('listitem')
}

export function clearReferenceImagesButton(window: Page): Locator {
  return window.getByRole('button', { name: 'Clear reference images' })
}

export function removeReferenceImageButton(window: Page, filename: string): Locator {
  return window.getByRole('button', { name: `Remove ${filename}`, exact: true })
}

export function leftOutReferenceImageEntries(window: Page): Locator {
  return window.getByRole('list', { name: 'Left-out files' }).getByRole('listitem')
}

export async function pickReferenceImages(
  app: ElectronApplication,
  window: Page,
  filePaths: string[],
): Promise<void> {
  await stubOpenDialog(app, filePaths)
  await window.getByRole('button', { name: 'Add reference images' }).click()
  await expect.poll(() => openDialogOptions(app)).toBeDefined()
}
