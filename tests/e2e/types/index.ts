export type GenerationRequest = {
  authorization: string | undefined
  body: Record<string, unknown>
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
  generationRequests: GenerationRequest[]
  abortedGenerationRequests: GenerationRequest[]
  answeredGenerationRequests: GenerationRequest[]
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
