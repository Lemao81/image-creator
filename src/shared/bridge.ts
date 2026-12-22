import type {
  Candidate,
  ConnectionTestResult,
  GenerationQuality,
  GenerationRequest,
  GenerationResult,
  ModelListAddResult,
  ModelListEntry,
  ModelListFetchResult,
  OutputFormat,
  OutputSize,
  ProviderSettings,
  ProviderSettingsUpdate,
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
  ) => Promise<void>
  isFakeProvider: () => Promise<boolean>
  loadOutputSize: () => Promise<OutputSize | null>
  storeOutputSize: (size: OutputSize) => Promise<void>
  loadOutputFormat: () => Promise<OutputFormat | null>
  storeOutputFormat: (format: OutputFormat) => Promise<void>
  loadGenerationQuality: () => Promise<GenerationQuality | null>
  storeGenerationQuality: (quality: GenerationQuality) => Promise<void>
  loadTransparentBackground: () => Promise<boolean | null>
  storeTransparentBackground: (transparentBackground: boolean) => Promise<void>
}
