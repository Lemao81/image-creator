import { contextBridge, ipcRenderer } from 'electron'
import type { Bridge } from '~/bridge'
import { IpcChannel } from '~/constants'

const bridge: Bridge = {
  loadProviderSettings: () => ipcRenderer.invoke(IpcChannel.loadProviderSettings),
  saveProviderSettings: (u) => ipcRenderer.invoke(IpcChannel.saveProviderSettings, u),
  testConnection: (u) => ipcRenderer.invoke(IpcChannel.testConnection, u),
  loadModelList: () => ipcRenderer.invoke(IpcChannel.loadModelList),
  addModelListEntry: (e) => ipcRenderer.invoke(IpcChannel.addModelListEntry, e),
  removeModelListEntry: (n) => ipcRenderer.invoke(IpcChannel.removeModelListEntry, n),
  fetchLatestModels: (u) => ipcRenderer.invoke(IpcChannel.fetchLatestModels, u),
  generate: (r) => ipcRenderer.invoke(IpcChannel.generate, r),
  cancelGeneration: () => ipcRenderer.invoke(IpcChannel.cancelGeneration),
  accept: (c, s, f) => ipcRenderer.invoke(IpcChannel.accept, c, s, f),
  isFakeProvider: () => ipcRenderer.invoke(IpcChannel.isFakeProvider),
  loadOutputSize: () => ipcRenderer.invoke(IpcChannel.loadOutputSize),
  storeOutputSize: (s) => ipcRenderer.invoke(IpcChannel.storeOutputSize, s),
  loadOutputFormat: () => ipcRenderer.invoke(IpcChannel.loadOutputFormat),
  storeOutputFormat: (f) => ipcRenderer.invoke(IpcChannel.storeOutputFormat, f),
  loadGenerationQuality: () => ipcRenderer.invoke(IpcChannel.loadGenerationQuality),
  storeGenerationQuality: (q) => ipcRenderer.invoke(IpcChannel.storeGenerationQuality, q),
  loadTransparentBackground: () => ipcRenderer.invoke(IpcChannel.loadTransparentBackground),
  storeTransparentBackground: (t) => ipcRenderer.invoke(IpcChannel.storeTransparentBackground, t),
}

contextBridge.exposeInMainWorld('bridge', bridge)
