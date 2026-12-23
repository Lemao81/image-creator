export type ProviderSettings = {
  baseUrl: string
  model: string
  hasApiKey: boolean
}

export type ProviderSettingsUpdate = {
  baseUrl: string
  model: string
  apiKey: string
}

export type ModelListEntry = {
  name: string
  note?: string
}

type FailureResult = {
  ok: false
  message: string
}

export type ModelListAddResult = { ok: true; modelList: ModelListEntry[] } | FailureResult

export type ModelListFetchResult =
  | { ok: true; modelList: ModelListEntry[]; added: string[] }
  | FailureResult

export type ConnectionTestResult = { ok: true } | FailureResult

export type TokenKind = 'textInput' | 'imageInput' | 'imageOutput'

export type TokenCost = {
  tokens: number
  pricePerMillion: number
  amount: number
}

export type CostEstimate = {
  total: number
  breakdown: Record<TokenKind, TokenCost>
  pricesCheckedOn: string
}

export type MissingCostEstimate =
  | { ok: false; reason: 'no-token-usage' }
  | { ok: false; reason: 'no-model-prices'; model: string }

export type CostEstimateResult = { ok: true; estimate: CostEstimate } | MissingCostEstimate

export type Candidate = {
  image: Uint8Array<ArrayBuffer>
  prompt: string
  costEstimate: CostEstimateResult
}

export type OutputSize = {
  width: number
  height: number
}

export type OutputFormat = 'png' | 'jpeg' | 'webp' | 'ico'

export type AcceptRequest = {
  candidate: Candidate
  outputSize: OutputSize
  outputFormat: OutputFormat
  lossless: boolean
}

export type PickedReferenceImage = {
  filePath: string
  size: number
}

export type GenerationQuality = 'auto' | 'low' | 'medium' | 'high' | 'xhigh' | 'max'

export type RememberedSettings = {
  outputSize: OutputSize
  outputFormat: OutputFormat
  generationQuality: GenerationQuality
  transparentBackground: boolean
  lossless: boolean
}

export type RememberedSettingKey = keyof RememberedSettings

export type GenerationRequest = {
  prompt: string
  referenceImages: string[]
  outputSize: OutputSize
  generationQuality: GenerationQuality
  transparentBackground: boolean
}

export type GenerationResult = { ok: true; candidate: Candidate } | FailureResult
