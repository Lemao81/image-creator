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
  pickReferenceImages: () => ipcRenderer.invoke(IpcChannel.pickReferenceImages),
  generate: (r) => ipcRenderer.invoke(IpcChannel.generate, r),
  cancelGeneration: () => ipcRenderer.invoke(IpcChannel.cancelGeneration),
  accept: (r) => ipcRenderer.invoke(IpcChannel.accept, r),
  isFakeProvider: () => ipcRenderer.invoke(IpcChannel.isFakeProvider),
  loadRememberedSetting: (k) => ipcRenderer.invoke(IpcChannel.loadRememberedSetting, k),
  storeRememberedSetting: (k, v) => ipcRenderer.invoke(IpcChannel.storeRememberedSetting, k, v),
}

contextBridge.exposeInMainWorld('bridge', bridge)
