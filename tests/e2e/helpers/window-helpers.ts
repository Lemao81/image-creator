import type { ElectronApplication } from '@playwright/test'
import type { Rectangle } from 'electron'

export function moveWindow(app: ElectronApplication, bounds: Rectangle): Promise<void> {
  return app.evaluate(
    ({ BrowserWindow }, b) => BrowserWindow.getAllWindows()[0].setBounds(b),
    bounds,
  )
}

export function windowBounds(app: ElectronApplication): Promise<Rectangle> {
  return app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBounds())
}
