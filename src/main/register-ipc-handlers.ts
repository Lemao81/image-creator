import { BrowserWindow, ipcMain } from 'electron'
import { IpcChannel } from '~/constants'
import type {
  Candidate,
  GenerationQuality,
  GenerationRequest,
  ModelListEntry,
  OutputFormat,
  OutputSize,
  ProviderSettingsUpdate,
} from '~/types'
import { accept } from './ipc-handlers/acceptance'
import { testConnection } from './ipc-handlers/connection-test'
import { cancelGeneration, generate } from './ipc-handlers/generation'
import { fetchLatestModels } from './ipc-handlers/model-list-fetch'
import {
  addModelListEntry,
  loadGenerationQuality,
  loadModelList,
  loadOutputFormat,
  loadOutputSize,
  loadProviderSettings,
  loadTransparentBackground,
  removeModelListEntry,
  saveProviderSettings,
  storeGenerationQuality,
  storeOutputFormat,
  storeOutputSize,
  storeTransparentBackground,
} from './ipc-handlers/settings-store'

export function registerIpcHandlers(fakeProvider: boolean): void {
  ipcMain.handle(IpcChannel.loadProviderSettings, () => loadProviderSettings())
  ipcMain.handle(IpcChannel.saveProviderSettings, (_, u: ProviderSettingsUpdate) =>
    saveProviderSettings(u),
  )

  ipcMain.handle(IpcChannel.testConnection, (_, u: ProviderSettingsUpdate) =>
    testConnection(u, fakeProvider),
  )

  ipcMain.handle(IpcChannel.loadModelList, () => loadModelList())
  ipcMain.handle(IpcChannel.addModelListEntry, (_, e: ModelListEntry) => addModelListEntry(e))

  ipcMain.handle(IpcChannel.removeModelListEntry, (_, n: string) => removeModelListEntry(n))

  ipcMain.handle(IpcChannel.fetchLatestModels, (_, u: ProviderSettingsUpdate) =>
    fetchLatestModels(u, fakeProvider),
  )

  ipcMain.handle(IpcChannel.generate, (_, r: GenerationRequest) => generate(r, fakeProvider))

  ipcMain.handle(IpcChannel.cancelGeneration, () => cancelGeneration())
  ipcMain.handle(
    IpcChannel.accept,
    (event, candidate: Candidate, outputSize: OutputSize, outputFormat: OutputFormat) =>
      accept(BrowserWindow.fromWebContents(event.sender), candidate, outputSize, outputFormat),
  )

  ipcMain.handle(IpcChannel.isFakeProvider, () => fakeProvider)

  ipcMain.handle(IpcChannel.loadOutputSize, () => loadOutputSize())
  ipcMain.handle(IpcChannel.storeOutputSize, (_, s: OutputSize) => storeOutputSize(s))

  ipcMain.handle(IpcChannel.loadOutputFormat, () => loadOutputFormat())
  ipcMain.handle(IpcChannel.storeOutputFormat, (_, f: OutputFormat) => storeOutputFormat(f))

  ipcMain.handle(IpcChannel.loadGenerationQuality, () => loadGenerationQuality())
  ipcMain.handle(IpcChannel.storeGenerationQuality, (_, q: GenerationQuality) =>
    storeGenerationQuality(q),
  )

  ipcMain.handle(IpcChannel.loadTransparentBackground, () => loadTransparentBackground())
  ipcMain.handle(IpcChannel.storeTransparentBackground, (_, b: boolean) =>
    storeTransparentBackground(b),
  )
}
