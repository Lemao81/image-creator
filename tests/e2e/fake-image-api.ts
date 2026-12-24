import { readFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import path from 'node:path'
import { buffer, json } from 'node:stream/consumers'
import {
  defaultTokenUsage,
  fakeApiKey,
  fixtureImagePaths,
  mixedModels,
  rotatingImageNames,
  transparentImageName,
} from './constants'
import type { FakeImageApi, FakeTokenUsage, RecordedFile, RecordedGenerationRequest } from './types'

type RequestContent = Pick<RecordedGenerationRequest, 'body' | 'files'>

const fixtureImageRoute = '/files/'

const generationEndpoint = '/images/generations'

const editEndpoint = '/images/edits'

function sendBody(
  response: ServerResponse,
  contentType: string,
  body: string | Buffer,
  status = 200,
): void {
  response.writeHead(status, { 'Content-Type': contentType }).end(body)
}

function sendJson(response: ServerResponse, body: unknown, status = 200): void {
  sendBody(response, 'application/json', JSON.stringify(body), status)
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

async function readFixtureImages(): Promise<Map<string, Buffer>> {
  const entries = await Promise.all(
    fixtureImagePaths.map(
      async (imagePath) => [path.basename(imagePath), await readFile(imagePath)] as const,
    ),
  )

  return new Map(entries)
}

async function readJsonContent(request: IncomingMessage): Promise<RequestContent> {
  const body = (await json(request)) as Record<string, unknown>

  return { body, files: [] }
}

async function readFormContent(request: IncomingMessage): Promise<RequestContent> {
  const form = await buffer(request)
  const headers = { 'Content-Type': request.headers['content-type'] ?? '' }
  const formData = await new Response(form, { headers }).formData()
  const body: Record<string, unknown> = {}
  const files: RecordedFile[] = []

  for (const [field, value] of formData) {
    if (typeof value === 'string') {
      body[field] = value
    } else {
      const content = await value.arrayBuffer()
      files.push({
        field,
        filename: value.name,
        contentType: value.type,
        content: Buffer.from(content),
      })
    }
  }

  return { body, files }
}

export async function startFakeImageApi(): Promise<FakeImageApi> {
  const fixtureImages = await readFixtureImages()
  const generationRequests: RecordedGenerationRequest[] = []
  const abortedGenerationRequests: RecordedGenerationRequest[] = []
  const answeredGenerationRequests: RecordedGenerationRequest[] = []
  let heldGenerations: Promise<void> | null = null
  let nextGenerationFailure: { status: number; message: string } | null = null
  let models = mixedModels
  let webPage = false
  let tokenUsage: FakeTokenUsage | null = defaultTokenUsage
  let transparentImages = false
  let urlImages = false

  function nextImageName(): string {
    return transparentImages
      ? transparentImageName
      : rotatingImageNames[generationRequests.length % rotatingImageNames.length]
  }

  function recordGenerationRequest(
    generationRequest: RecordedGenerationRequest,
    response: ServerResponse,
  ): void {
    generationRequests.push(generationRequest)
    response.on('close', () => {
      if (!response.writableFinished) {
        abortedGenerationRequests.push(generationRequest)
      }
    })

    response.on('finish', () => answeredGenerationRequests.push(generationRequest))
  }

  function generationImage(imageName: string): unknown {
    return urlImages
      ? { url: `${baseUrl}${fixtureImageRoute}${imageName}` }
      : { b64_json: fixtureImages.get(imageName)?.toString('base64') }
  }

  async function handleGeneration(
    endpoint: string,
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<void> {
    const readContent = endpoint === editEndpoint ? readFormContent : readJsonContent
    const { body, files } = await readContent(request)
    const generationRequest = {
      endpoint,
      authorization: request.headers.authorization,
      body,
      files,
    }

    const imageName = nextImageName()
    recordGenerationRequest(generationRequest, response)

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

    sendJson(response, {
      created: Math.floor(Date.now() / 1000),
      data: [generationImage(imageName)],
      ...(tokenUsage && { usage: responseUsage(tokenUsage) }),
    })
  }

  function handleModels(request: IncomingMessage, response: ServerResponse): void {
    if (webPage) {
      sendBody(response, 'text/html', '<!doctype html>')

      return
    }

    if (request.headers.authorization !== `Bearer ${fakeApiKey}`) {
      sendJson(response, { error: { message: 'Incorrect API key provided' } }, 401)

      return
    }

    sendJson(response, {
      object: 'list',
      data: models.map((model) => ({ ...model, object: 'model' })),
    })
  }

  function handleFixtureImage(url: string, response: ServerResponse): void {
    const image = fixtureImages.get(url.slice(fixtureImageRoute.length))
    if (!image) {
      response.writeHead(404).end()

      return
    }

    sendBody(response, 'image/png', image)
  }

  async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    if (
      request.method === 'POST' &&
      (request.url === generationEndpoint || request.url === editEndpoint)
    ) {
      await handleGeneration(request.url, request, response)

      return
    }

    if (request.method === 'GET' && request.url === '/models') {
      handleModels(request, response)

      return
    }

    if (request.method === 'GET' && request.url?.startsWith(fixtureImageRoute)) {
      handleFixtureImage(request.url, response)

      return
    }

    response.writeHead(404).end()
  }

  const server = createServer((request, response) => {
    handle(request, response).catch((error: unknown) => {
      console.error(`Fake image API failed on ${request.method} ${request.url}:`, error)
      if (!response.headersSent) {
        response.writeHead(500)
      }

      response.end()
    })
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
