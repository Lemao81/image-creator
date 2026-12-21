import type { DecryptedProviderSettings, GeneratedImage, ImageProvider, ListedModel } from '#/types'
import type { ResponseImage } from '#/types/api-types'
import {
  errorResponseMessage,
  parseImagesResponse,
  parseModelsResponse,
} from '#/utils/api-response-helpers'
import { tokenUsage } from '#/utils/cost-estimate-helpers'
import { generationSize } from '#/utils/generation-size-helpers'
import { endpoint } from '#/utils/helpers'
import type { OutputSize } from '~/types'

async function apiError(response: Response): Promise<Error> {
  const body = await response.text().catch(() => '')
  const message = errorResponseMessage(body)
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

    const body = await response.text()
    const { data, usage } = parseImagesResponse(body)
    const image = await imageBytes(data[0], signal)

    return {
      image,
      model,
      usage: usage && tokenUsage(usage),
    }
  }

  async function listModels(): Promise<ListedModel[]> {
    const response = await fetch(endpoint(baseUrl, '/models'), {
      headers: { Authorization: `Bearer ${apiKey}` },
    })

    if (!response.ok) {
      throw await apiError(response)
    }

    const body = await response.text()
    const { data } = parseModelsResponse(body)

    return data.map((m) => ({ id: m.id, shutdownDate: m.shutdown_date ?? undefined }))
  }

  async function testConnection(): Promise<void> {
    await listModels()
  }

  return {
    generate,
    testConnection,
    listModels,
  }
}
