export type RecordedFile = {
  field: string
  filename: string
  contentType: string
  content: Buffer
}

export type RecordedGenerationRequest = {
  endpoint: string
  authorization: string | undefined
  body: Record<string, unknown>
  files: RecordedFile[]
}

export type FakeListedModel = {
  id: string
  shutdown_date?: string
}

export type FakeTokenUsage = {
  textInput: number
  imageInput: number
  imageOutput: number
}

export type FakeImageApi = {
  baseUrl: string
  generationRequests: RecordedGenerationRequest[]
  abortedGenerationRequests: RecordedGenerationRequest[]
  answeredGenerationRequests: RecordedGenerationRequest[]
  holdGenerations: () => () => void
  failNextGeneration: (status: number, message: string) => void
  serveModels: (models: FakeListedModel[]) => void
  serveWebPage: () => void
  serveTokenUsage: (usage: FakeTokenUsage) => void
  omitTokenUsage: () => void
  serveTransparentImages: () => void
  serveUrlImages: () => void
  stop: () => Promise<void>
}
