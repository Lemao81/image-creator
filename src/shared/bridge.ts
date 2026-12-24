import type {
  AcceptRequest,
  ConnectionTestResult,
  GenerationRequest,
  GenerationResult,
  ModelListAddResult,
  ModelListEntry,
  ModelListFetchResult,
  PickedFile,
  ProviderSettings,
  ProviderSettingsUpdate,
  RememberedSettingKey,
  RememberedSettings,
} from './types'

export type Bridge = {
  loadProviderSettings: () => Promise<ProviderSettings | null>
  saveProviderSettings: (update: ProviderSettingsUpdate) => Promise<ProviderSettings>
  testConnection: (update: ProviderSettingsUpdate) => Promise<ConnectionTestResult>
  loadModelList: () => Promise<ModelListEntry[]>
  addModelListEntry: (entry: ModelListEntry) => Promise<ModelListAddResult>
  removeModelListEntry: (name: string) => Promise<ModelListEntry[]>
  fetchLatestModels: (update: ProviderSettingsUpdate) => Promise<ModelListFetchResult>
  pickReferenceImages: () => Promise<PickedFile[]>
  generate: (request: GenerationRequest) => Promise<GenerationResult>
  cancelGeneration: () => Promise<void>
  accept: (request: AcceptRequest) => Promise<void>
  isFakeProvider: () => Promise<boolean>
  loadRememberedSetting: <Key extends RememberedSettingKey>(
    key: Key,
  ) => Promise<RememberedSettings[Key] | null>
  storeRememberedSetting: <Key extends RememberedSettingKey>(
    key: Key,
    value: RememberedSettings[Key],
  ) => Promise<void>
}
