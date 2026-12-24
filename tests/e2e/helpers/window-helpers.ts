import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { type ElectronApplication, expect } from '@playwright/test'
import type { Rectangle } from 'electron'

export function moveWindow(app: ElectronApplication, bounds: Rectangle): Promise<void> {
  return app.evaluate(
    ({ BrowserWindow }, newBounds) => BrowserWindow.getAllWindows()[0].setBounds(newBounds),
    bounds,
  )
}

export function windowBounds(app: ElectronApplication): Promise<Rectangle> {
  return app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBounds())
}

export async function waitForSavedBounds(userDataDir: string, bounds: Rectangle): Promise<void> {
  await expect(async () => {
    const file = await readFile(path.join(userDataDir, 'settings.json'), 'utf8')
    expect(JSON.parse(file).windowBounds).toEqual(bounds)
  }).toPass({ timeout: 5000 })
}

export async function killApp(app: ElectronApplication): Promise<void> {
  const closed = app.waitForEvent('close')
  await app.evaluate(() => process.kill(process.pid)).catch(() => undefined)
  await closed
}
