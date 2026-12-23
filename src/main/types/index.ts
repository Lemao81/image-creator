import type { Rectangle } from 'electron'
import type { GenerationRequest, ModelListEntry, RememberedSettings, TokenKind } from '~/types'

export type StoredProviderSettings = {
  baseUrl: string
  model: string
  encryptedApiKey?: string
}

export type StoredSettings = Partial<RememberedSettings> & {
  provider?: StoredProviderSettings
  modelList?: ModelListEntry[]
  saveFolder?: string
  referenceImageFolder?: string
  windowBounds?: Rectangle
}

export type DecryptedProviderSettings = {
  baseUrl: string
  model: string
  apiKey: string
}

export type GenerationSize = {
  width: number
  height: number
}

export type CustomSizeRules = {
  step: number
  maxAspectRatio: number
  maxEdge: number
  minPixelCount: number
  maxPixelCount: number
}

export type ListedModel = {
  id: string
  shutdownDate?: string
}

export type TokenUsage = Record<TokenKind, number>

export type TokenPrices = Record<TokenKind, number>

export type GeneratedImage = {
  image: Uint8Array<ArrayBuffer>
  model: string
  usage?: TokenUsage
}

export type ProviderGenerationRequest = Omit<GenerationRequest, 'referenceImages'> & {
  referenceImages: File[]
}

export type ImageProvider = {
  generate: (request: ProviderGenerationRequest, signal: AbortSignal) => Promise<GeneratedImage>
  testConnection: () => Promise<void>
  listModels: () => Promise<ListedModel[]>
}

export type OutputFormatFile = {
  extension: string
  filterName: string
}
