import { readFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { json } from 'node:stream/consumers'
import {
  defaultTokenUsage,
  fakeApiKey,
  fixtureImageNames,
  fixtureImagePaths,
  mixedModels,
  rotatingImageNames,
  transparentImageName,
} from './constants'
import type { FakeImageApi, FakeTokenUsage, GenerationRequest } from './types'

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

  async function handleGeneration(
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<void> {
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
  }

  function handleModels(request: IncomingMessage, response: ServerResponse): void {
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
  }

  function handleFixtureImage(response: ServerResponse, fixtureImageIndex: number): void {
    response.writeHead(200, { 'Content-Type': 'image/png' }).end(fixtureImages[fixtureImageIndex])
  }

  async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    if (request.method === 'POST' && request.url === '/images/generations') {
      await handleGeneration(request, response)

      return
    }

    if (request.method === 'GET' && request.url === '/models') {
      handleModels(request, response)

      return
    }

    const fixtureImageIndex = fixtureImageNames.findIndex((n) => request.url === `/files/${n}`)
    if (request.method === 'GET' && fixtureImageIndex !== -1) {
      handleFixtureImage(response, fixtureImageIndex)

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
