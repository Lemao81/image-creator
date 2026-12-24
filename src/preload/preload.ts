import { contextBridge, ipcRenderer } from 'electron'
import type { Bridge } from '~/bridge'
import { IpcChannel } from '~/constants'

const bridge: Bridge = {
  loadProviderSettings: () => ipcRenderer.invoke(IpcChannel.loadProviderSettings),
  saveProviderSettings: (update) => ipcRenderer.invoke(IpcChannel.saveProviderSettings, update),
  testConnection: (update) => ipcRenderer.invoke(IpcChannel.testConnection, update),
  loadModelList: () => ipcRenderer.invoke(IpcChannel.loadModelList),
  addModelListEntry: (entry) => ipcRenderer.invoke(IpcChannel.addModelListEntry, entry),
  removeModelListEntry: (name) => ipcRenderer.invoke(IpcChannel.removeModelListEntry, name),
  fetchLatestModels: (update) => ipcRenderer.invoke(IpcChannel.fetchLatestModels, update),
  pickReferenceImages: () => ipcRenderer.invoke(IpcChannel.pickReferenceImages),
  generate: (request) => ipcRenderer.invoke(IpcChannel.generate, request),
  cancelGeneration: () => ipcRenderer.invoke(IpcChannel.cancelGeneration),
  accept: (request) => ipcRenderer.invoke(IpcChannel.accept, request),
  isFakeProvider: () => ipcRenderer.invoke(IpcChannel.isFakeProvider),
  loadRememberedSetting: (key) => ipcRenderer.invoke(IpcChannel.loadRememberedSetting, key),
  storeRememberedSetting: (key, value) =>
    ipcRenderer.invoke(IpcChannel.storeRememberedSetting, key, value),
}

contextBridge.exposeInMainWorld('bridge', bridge)
