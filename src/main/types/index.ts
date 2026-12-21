import type { Rectangle } from 'electron'
import type { ModelListEntry, OutputFormat, OutputSize, TokenKind } from '~/types'

export type StoredProviderSettings = {
  baseUrl: string
  model: string
  encryptedApiKey?: string
}

export type StoredSettings = {
  provider?: StoredProviderSettings
  modelList?: ModelListEntry[]
  saveFolder?: string
  outputSize?: OutputSize
  outputFormat?: OutputFormat
  transparentBackground?: boolean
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

export type ResponseUsage = {
  input_tokens_details?: { text_tokens?: number; image_tokens?: number } | null
  output_tokens?: number
}

export type TokenUsage = Record<TokenKind, number>

export type TokenPrices = Record<TokenKind, number>

export type GeneratedImage = {
  image: Uint8Array<ArrayBuffer>
  model: string
  usage?: TokenUsage
}

export type ImageProvider = {
  generate: (
    prompt: string,
    outputSize: OutputSize,
    transparentBackground: boolean,
    signal: AbortSignal,
  ) => Promise<GeneratedImage>
  testConnection: () => Promise<void>
  listModels: () => Promise<ListedModel[]>
}

export type OutputFormatFile = {
  extension: string
  filterName: string
}
