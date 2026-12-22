import type {
  Candidate,
  ConnectionTestResult,
  GenerationRequest,
  GenerationResult,
  ModelListAddResult,
  ModelListEntry,
  ModelListFetchResult,
  OutputFormat,
  OutputSize,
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
  generate: (request: GenerationRequest) => Promise<GenerationResult>
  cancelGeneration: () => Promise<void>
  accept: (
    candidate: Candidate,
    outputSize: OutputSize,
    outputFormat: OutputFormat,
    lossless: boolean,
  ) => Promise<void>
  isFakeProvider: () => Promise<boolean>
  loadRememberedSetting: <Key extends RememberedSettingKey>(
    key: Key,
  ) => Promise<RememberedSettings[Key] | null>
  storeRememberedSetting: <Key extends RememberedSettingKey>(
    key: Key,
    value: RememberedSettings[Key],
  ) => Promise<void>
}
