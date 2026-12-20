import type {
  DecryptedProviderSettings,
  GeneratedImage,
  ImageProvider,
  ListedModel,
  TokenUsage,
} from '#/types'
import { generationSize } from '#/utils/generation-size-helpers'
import { endpoint } from '#/utils/helpers'
import type { OutputSize } from '~/types'

type ResponseImage = {
  b64_json?: string
  url?: string
}

type ResponseUsage = {
  input_tokens_details?: { text_tokens?: number; image_tokens?: number } | null
  output_tokens?: number
}

type ImagesResponse = {
  data: ResponseImage[]
  usage?: ResponseUsage | null
}

type ModelsResponse = {
  data: { id: string; shutdown_date?: string }[]
}

type ErrorResponse = {
  error?: { message?: string }
}

async function apiError(response: Response): Promise<Error> {
  const body = (await response.json().catch(() => null)) as ErrorResponse | null
  const message = body?.error?.message
  const status = `Image API responded with status ${response.status}`

  return new Error(message ? `${status}: ${message}` : status)
}

async function fetchImage(url: string, signal: AbortSignal): Promise<Uint8Array<ArrayBuffer>> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Image download failed with status ${response.status}`)
  }

  const image = await response.arrayBuffer()

  return new Uint8Array(image)
}

async function imageBytes(
  image: ResponseImage | undefined,
  signal: AbortSignal,
): Promise<Uint8Array<ArrayBuffer>> {
  if (image?.b64_json) {
    return Buffer.from(image.b64_json, 'base64')
  }

  if (image?.url) {
    return fetchImage(image.url, signal)
  }

  throw new Error('Image API returned no image')
}

function tokenUsage(usage: ResponseUsage | null | undefined): TokenUsage | undefined {
  const textInput = usage?.input_tokens_details?.text_tokens
  const imageInput = usage?.input_tokens_details?.image_tokens
  const imageOutput = usage?.output_tokens
  if (
    typeof textInput !== 'number' ||
    typeof imageInput !== 'number' ||
    typeof imageOutput !== 'number'
  ) {
    return undefined
  }

  return {
    textInput,
    imageInput,
    imageOutput,
  }
}

export function createOpenAiCompatibleProvider({
  baseUrl,
  model,
  apiKey,
}: DecryptedProviderSettings): ImageProvider {
  async function generate(
    prompt: string,
    outputSize: OutputSize,
    transparentBackground: boolean,
    signal: AbortSignal,
  ): Promise<GeneratedImage> {
    const { width, height } = generationSize(model, outputSize)
    const response = await fetch(endpoint(baseUrl, '/images/generations'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        prompt,
        n: 1,
        size: `${width}x${height}`,
        ...(transparentBackground && { background: 'transparent' }),
      }),
      signal,
    })

    if (!response.ok) {
      throw await apiError(response)
    }

    const { data, usage } = (await response.json()) as ImagesResponse
    const image = await imageBytes(data[0], signal)

    return {
      image,
      model,
      usage: tokenUsage(usage),
    }
  }

  async function requestModels(): Promise<Response> {
    const response = await fetch(endpoint(baseUrl, '/models'), {
      headers: { Authorization: `Bearer ${apiKey}` },
    })

    if (!response.ok) {
      throw await apiError(response)
    }

    return response
  }

  async function testConnection(): Promise<void> {
    await requestModels()
  }

  async function listModels(): Promise<ListedModel[]> {
    const response = await requestModels()
    const { data } = (await response.json()) as ModelsResponse

    return data.map((m) => ({ id: m.id, shutdownDate: m.shutdown_date }))
  }

  return {
    generate,
    testConnection,
    listModels,
  }
}
