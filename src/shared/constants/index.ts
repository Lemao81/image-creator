import type { GenerationQuality, OutputFormat, OutputSize } from '~/types'

export const IpcChannel = {
  loadProviderSettings: 'provider-settings:load',
  saveProviderSettings: 'provider-settings:save',
  testConnection: 'provider-settings:test-connection',
  loadModelList: 'model-list:load',
  addModelListEntry: 'model-list:add',
  removeModelListEntry: 'model-list:remove',
  fetchLatestModels: 'model-list:fetch-latest',
  pickReferenceImages: 'reference-images:pick',
  generate: 'generation:start',
  cancelGeneration: 'generation:cancel',
  accept: 'candidate:accept',
  isFakeProvider: 'app:is-fake-provider',
  loadRememberedSetting: 'remembered-setting:load',
  storeRememberedSetting: 'remembered-setting:store',
} as const

export const outputSizePresets = [16, 32, 48, 64, 128, 256, 512, 768, 1024, 1536, 2048]

export const maxOutputSize = 4096

export const maxIcoSize = 256

export const defaultOutputSize: OutputSize = { width: 1024, height: 1024 }

export const outputFormatLabels: Record<OutputFormat, string> = {
  png: 'PNG',
  jpeg: 'JPEG',
  webp: 'WebP',
  ico: 'ICO',
}

export const defaultOutputFormat: OutputFormat = 'png'

export const generationQualityLabels: Record<GenerationQuality, string> = {
  auto: 'Auto',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  xhigh: 'Extra high',
  max: 'Max',
}

export const defaultGenerationQuality: GenerationQuality = 'auto'

export const referenceImageContentTypes = new Map([
  ['png', 'image/png'],
  ['jpg', 'image/jpeg'],
  ['jpeg', 'image/jpeg'],
  ['webp', 'image/webp'],
])

export const referenceImageSizeLimit = 50_000_000

export const maxReferenceImageCount = 16
