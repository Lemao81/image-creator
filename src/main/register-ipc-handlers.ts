import { BrowserWindow, ipcMain } from 'electron'
import { IpcChannel } from '~/constants'
import type {
  AcceptRequest,
  GenerationRequest,
  ModelListEntry,
  ProviderSettingsUpdate,
  RememberedSettingKey,
  RememberedSettings,
} from '~/types'
import { accept } from './ipc-handlers/acceptance'
import { testConnection } from './ipc-handlers/connection-test'
import { cancelGeneration, generate } from './ipc-handlers/generation'
import { fetchLatestModels } from './ipc-handlers/model-list-fetch'
import { pickReferenceImages } from './ipc-handlers/reference-images'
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

  ipcMain.handle(IpcChannel.pickReferenceImages, (event) =>
    pickReferenceImages(BrowserWindow.fromWebContents(event.sender)),
  )

  ipcMain.handle(IpcChannel.generate, (_, request: GenerationRequest) =>
    generate(request, fakeProvider),
  )

  ipcMain.handle(IpcChannel.cancelGeneration, () => cancelGeneration())
  ipcMain.handle(IpcChannel.accept, (event, request: AcceptRequest) =>
    accept(BrowserWindow.fromWebContents(event.sender), request),
  )

  ipcMain.handle(IpcChannel.isFakeProvider, () => fakeProvider)

  ipcMain.handle(IpcChannel.loadRememberedSetting, (_, key: RememberedSettingKey) =>
    loadRememberedSetting(key),
  )

  ipcMain.handle(
    IpcChannel.storeRememberedSetting,
    (_, key: RememberedSettingKey, value: RememberedSettings[RememberedSettingKey]) =>
      storeRememberedSetting(key, value),
  )
}
