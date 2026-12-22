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
  accept: (c, s, f, l) => ipcRenderer.invoke(IpcChannel.accept, c, s, f, l),
  isFakeProvider: () => ipcRenderer.invoke(IpcChannel.isFakeProvider),
  loadRememberedSetting: (k) => ipcRenderer.invoke(IpcChannel.loadRememberedSetting, k),
  storeRememberedSetting: (k, v) => ipcRenderer.invoke(IpcChannel.storeRememberedSetting, k, v),
}

contextBridge.exposeInMainWorld('bridge', bridge)
