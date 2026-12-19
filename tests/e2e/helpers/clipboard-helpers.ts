import type { ElectronApplication } from '@playwright/test'

export function clearClipboard(app: ElectronApplication): Promise<void> {
  return app.evaluate(({ clipboard }) => clipboard.clear())
}

export function clipboardText(app: ElectronApplication): Promise<string> {
  return app.evaluate(({ clipboard }) => clipboard.readText())
}
