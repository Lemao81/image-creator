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
  ipcMain.handle(IpcChannel.saveProviderSettings, (_, update: ProviderSettingsUpdate) =>
    saveProviderSettings(update),
  )

  ipcMain.handle(IpcChannel.testConnection, (_, update: ProviderSettingsUpdate) =>
    testConnection(update, fakeProvider),
  )

  ipcMain.handle(IpcChannel.loadModelList, () => loadModelList())
  ipcMain.handle(IpcChannel.addModelListEntry, (_, entry: ModelListEntry) =>
    addModelListEntry(entry),
  )

  ipcMain.handle(IpcChannel.removeModelListEntry, (_, name: string) => removeModelListEntry(name))

  ipcMain.handle(IpcChannel.fetchLatestModels, (_, update: ProviderSettingsUpdate) =>
    fetchLatestModels(update, fakeProvider),
  )

  ipcMain.handle(IpcChannel.generate, (_, request: GenerationRequest) =>
    generate(request, fakeProvider),
  )

  ipcMain.handle(IpcChannel.cancelGeneration, () => cancelGeneration())
  ipcMain.handle(
    IpcChannel.accept,
    (event, candidate: Candidate, outputSize: OutputSize, outputFormat: OutputFormat) =>
      accept(BrowserWindow.fromWebContents(event.sender), candidate, outputSize, outputFormat),
  )

  ipcMain.handle(IpcChannel.isFakeProvider, () => fakeProvider)

  ipcMain.handle(IpcChannel.loadOutputSize, () => loadOutputSize())
  ipcMain.handle(IpcChannel.storeOutputSize, (_, size: OutputSize) => storeOutputSize(size))

  ipcMain.handle(IpcChannel.loadOutputFormat, () => loadOutputFormat())
  ipcMain.handle(IpcChannel.storeOutputFormat, (_, format: OutputFormat) =>
    storeOutputFormat(format),
  )

  ipcMain.handle(IpcChannel.loadGenerationQuality, () => loadGenerationQuality())
  ipcMain.handle(IpcChannel.storeGenerationQuality, (_, quality: GenerationQuality) =>
    storeGenerationQuality(quality),
  )

  ipcMain.handle(IpcChannel.loadTransparentBackground, () => loadTransparentBackground())
  ipcMain.handle(IpcChannel.storeTransparentBackground, (_, transparentBackground: boolean) =>
    storeTransparentBackground(transparentBackground),
  )
}
