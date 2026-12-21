import { readFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { type AddressInfo, createServer as createNetServer } from 'node:net'
import path from 'node:path'
import { json } from 'node:stream/consumers'

export type GenerationRequest = {
  authorization: string | undefined
  body: Record<string, unknown>
}

type FakeListedModel = {
  id: string
  shutdown_date?: string
}

type FakeTokenUsage = {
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

const rotatingImageNames = ['candidate.png', 'other-candidate.png']

const transparentImageName = 'transparent-candidate.png'

const fixtureImageNames = [...rotatingImageNames, transparentImageName]

export const fixtureImagePaths = fixtureImageNames.map((n) =>
  path.join(__dirname, '..', '..', 'fixtures', 'images', n),
)

export const fakeApiKey = 'sk-test'

export const wrongApiKey = 'sk-wrong'

export const fakeModel = 'gpt-image-2.6-flare'

export const samplePrompt = 'A watercolour fox in a snowy forest'

export const samplePromptSlug = 'a-watercolour-fox-in-a-snowy-forest'

export const otherSamplePrompt = 'A pencil sketch of a lighthouse at dusk'

export const otherSamplePromptSlug = 'a-pencil-sketch-of-a-lighthouse-at-dusk'

const defaultTokenUsage: FakeTokenUsage = {
  textInput: 20,
  imageInput: 0,
  imageOutput: 1056,
}

const mixedModels: FakeListedModel[] = [
  { id: 'gpt-5.5' },
  { id: 'gpt-image-2.5-flare' },
  { id: 'gpt-image-2.5-sunburst' },
  { id: 'gpt-image-2.6-sunburst' },
  { id: 'gpt-image-2.6-flare-2026-11-20' },
  { id: 'gpt-image-2.6-preview', shutdown_date: '2027-03-31' },
  { id: 'gpt-image-2.6-flare' },
  { id: 'text-embedding-3-large' },
]

function sendJson(response: ServerResponse, body: unknown, status = 200): void {
  response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body))
}

function responseUsage({ textInput, imageInput, imageOutput }: FakeTokenUsage): unknown {
  const inputTokens = textInput + imageInput

  return {
    input_tokens: inputTokens,
    input_tokens_details: { text_tokens: textInput, image_tokens: imageInput },
    output_tokens: imageOutput,
    total_tokens: inputTokens + imageOutput,
  }
}

export async function unreachableBaseUrl(): Promise<string> {
  const server = createNetServer()
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  await new Promise<void>((resolve) => server.close(() => resolve()))

  return `http://127.0.0.1:${port}`
}

export async function startFakeImageApi(): Promise<FakeImageApi> {
  const fixtureImages = await Promise.all(fixtureImagePaths.map((p) => readFile(p)))
  const generationRequests: GenerationRequest[] = []
  const abortedGenerationRequests: GenerationRequest[] = []
  const answeredGenerationRequests: GenerationRequest[] = []
  let heldGenerations: Promise<void> | null = null
  let nextGenerationFailure: { status: number; message: string } | null = null
  let models = mixedModels
  let webPage = false
  let tokenUsage: FakeTokenUsage | null = defaultTokenUsage
  let transparentImages = false
  let urlImages = false

  async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    if (request.method === 'POST' && request.url === '/images/generations') {
      const body = (await json(request)) as Record<string, unknown>
      const generationRequest = { authorization: request.headers.authorization, body }
      const imageName = transparentImages
        ? transparentImageName
        : rotatingImageNames[generationRequests.length % rotatingImageNames.length]

      const fixtureIndex = fixtureImageNames.indexOf(imageName)
      generationRequests.push(generationRequest)
      response.on('close', () => {
        if (!response.writableFinished) {
          abortedGenerationRequests.push(generationRequest)
        }
      })

      response.on('finish', () => answeredGenerationRequests.push(generationRequest))

      await heldGenerations
      if (response.destroyed) {
        return
      }

      if (nextGenerationFailure) {
        const { status, message } = nextGenerationFailure
        nextGenerationFailure = null
        sendJson(response, { error: { message } }, status)

        return
      }

      const image = urlImages
        ? { url: `${baseUrl}/files/${imageName}` }
        : { b64_json: fixtureImages[fixtureIndex].toString('base64') }

      sendJson(response, {
        created: Math.floor(Date.now() / 1000),
        data: [image],
        ...(tokenUsage && { usage: responseUsage(tokenUsage) }),
      })

      return
    }

    if (request.method === 'GET' && request.url === '/models') {
      if (webPage) {
        response.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html>')

        return
      }

      if (request.headers.authorization !== `Bearer ${fakeApiKey}`) {
        sendJson(response, { error: { message: 'Incorrect API key provided' } }, 401)

        return
      }

      sendJson(response, {
        object: 'list',
        data: models.map((m) => ({ ...m, object: 'model' })),
      })

      return
    }

    const fixtureImageIndex = fixtureImageNames.findIndex((n) => request.url === `/files/${n}`)
    if (request.method === 'GET' && fixtureImageIndex !== -1) {
      response.writeHead(200, { 'Content-Type': 'image/png' }).end(fixtureImages[fixtureImageIndex])

      return
    }

    response.writeHead(404).end()
  }

  const server = createServer((request, response) => {
    handle(request, response).catch(() => response.writeHead(500).end())
  })

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })

  const { port } = server.address() as AddressInfo
  const baseUrl = `http://127.0.0.1:${port}`

  return {
    baseUrl,
    generationRequests,
    abortedGenerationRequests,
    answeredGenerationRequests,
    holdGenerations: () => {
      let release: (() => void) | undefined
      heldGenerations = new Promise((resolve) => {
        release = resolve
      })

      return () => {
        heldGenerations = null
        release?.()
      }
    },
    failNextGeneration: (status, message) => {
      nextGenerationFailure = { status, message }
    },
    serveModels: (listed) => {
      models = listed
    },
    serveWebPage: () => {
      webPage = true
    },
    serveTokenUsage: (usage) => {
      tokenUsage = usage
    },
    omitTokenUsage: () => {
      tokenUsage = null
    },
    serveTransparentImages: () => {
      transparentImages = true
    },
    serveUrlImages: () => {
      urlImages = true
    },
    stop: () =>
      new Promise((resolve, reject) => {
        server.closeAllConnections()
        server.close((error) => (error ? reject(error) : resolve()))
      }),
  }
}
