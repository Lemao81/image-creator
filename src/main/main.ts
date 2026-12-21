import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { app, BrowserWindow, type Rectangle, screen } from 'electron'
import started from 'electron-squirrel-startup'
import { windowBoundsSaveDelayMs } from './constants'
import { loadWindowBounds, storeWindowBounds } from './ipc-handlers/settings-store'
import { registerIpcHandlers } from './register-ipc-handlers'
import { fitWindowBounds, startingWindowBounds } from './utils/window-bounds-helpers'

if (started) {
  app.quit()
}

const fakeProvider = !app.isPackaged && app.commandLine.hasSwitch('fake-provider')
if (fakeProvider) {
  const userDataDir = path.join(app.getPath('userData'), 'fake-provider')
  mkdirSync(userDataDir, { recursive: true })
  app.setPath('userData', userDataDir)
}

registerIpcHandlers(fakeProvider)

function loadRenderer(window: BrowserWindow): Promise<void> {
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    return window.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL)
  }

  return window.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`))
}

async function initialWindowBounds(): Promise<Rectangle> {
  try {
    const stored = await loadWindowBounds()
    if (stored) {
      return fitWindowBounds(stored, screen.getDisplayMatching(stored).workArea)
    }
  } catch (error) {
    console.error(error)
  }

  return startingWindowBounds(screen.getPrimaryDisplay())
}

async function saveBounds(window: BrowserWindow): Promise<void> {
  try {
    await storeWindowBounds(window.getNormalBounds())
  } catch (error) {
    console.error(error)
  }
}

function saveBoundsAfterChanges(window: BrowserWindow): void {
  let timer: NodeJS.Timeout | undefined

  function scheduleSave(): void {
    clearTimeout(timer)
    timer = setTimeout(() => void saveBounds(window), windowBoundsSaveDelayMs)
  }

  window.on('move', scheduleSave)
  window.on('resize', scheduleSave)
  window.once('closed', () => clearTimeout(timer))
}

async function saveBoundsAndClose(window: BrowserWindow): Promise<void> {
  await saveBounds(window)

  if (!window.isDestroyed()) {
    window.close()
  }
}

async function createMainWindow(): Promise<void> {
  const bounds = await initialWindowBounds()
  const mainWindow = new BrowserWindow({
    ...bounds,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  saveBoundsAfterChanges(mainWindow)
  mainWindow.once('close', (event) => {
    event.preventDefault()
    void saveBoundsAndClose(mainWindow)
  })

  await loadRenderer(mainWindow)
}

app.on('ready', () => {
  createMainWindow().catch(console.error)
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow().catch(console.error)
  }
})
