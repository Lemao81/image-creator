import { BrowserWindow, ipcMain } from 'electron'
import { IpcChannel } from '~/constants'
import type {
  Candidate,
  GenerationRequest,
  ModelListEntry,
  OutputFormat,
  OutputSize,
  ProviderSettingsUpdate,
  RememberedSettingKey,
  RememberedSettings,
} from '~/types'
import { accept } from './ipc-handlers/acceptance'
import { testConnection } from './ipc-handlers/connection-test'
import { cancelGeneration, generate } from './ipc-handlers/generation'
import { fetchLatestModels } from './ipc-handlers/model-list-fetch'
import {
  addModelListEntry,
  loadModelList,
  loadProviderSettings,
  loadRememberedSetting,
  removeModelListEntry,
  saveProviderSettings,
  storeRememberedSetting,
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
    (
      event,
      candidate: Candidate,
      outputSize: OutputSize,
      outputFormat: OutputFormat,
      lossless: boolean,
    ) =>
      accept(
        BrowserWindow.fromWebContents(event.sender),
        candidate,
        outputSize,
        outputFormat,
        lossless,
      ),
  )

  ipcMain.handle(IpcChannel.isFakeProvider, () => fakeProvider)

  ipcMain.handle(IpcChannel.loadRememberedSetting, (_, k: RememberedSettingKey) =>
    loadRememberedSetting(k),
  )

  ipcMain.handle(
    IpcChannel.storeRememberedSetting,
    (_, k: RememberedSettingKey, v: RememberedSettings[RememberedSettingKey]) =>
      storeRememberedSetting(k, v),
  )
}
