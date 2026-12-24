import type {
  DecryptedProviderSettings,
  GeneratedImage,
  ImageProvider,
  ListedModel,
  ProviderGenerationRequest,
} from '#/types'
import type { ResponseImage } from '#/types/api-types'
import {
  errorResponseMessage,
  parseImagesResponse,
  parseModelsResponse,
} from '#/utils/api-response-helpers'
import { tokenUsage } from '#/utils/cost-estimate-helpers'
import { generationSize } from '#/utils/generation-size-helpers'
import { endpoint } from '#/utils/helpers'

type RequestFields = Record<string, string | number>

async function apiError(response: Response): Promise<Error> {
  const message = await errorResponseMessage(response)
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

function editForm(fields: RequestFields, referenceImages: File[]): FormData {
  const form = new FormData()
  for (const [name, value] of Object.entries(fields)) {
    form.append(name, String(value))
  }

  for (const referenceImage of referenceImages) {
    form.append('image[]', referenceImage)
  }

  return form
}

export function createOpenAiCompatibleProvider({
  baseUrl,
  model,
  apiKey,
}: DecryptedProviderSettings): ImageProvider {
  function post(
    path: string,
    body: string | FormData,
    signal: AbortSignal,
    headers?: Record<string, string>,
  ): Promise<Response> {
    return fetch(endpoint(baseUrl, path), {
      method: 'POST',
      headers: { ...headers, Authorization: `Bearer ${apiKey}` },
      body,
      signal,
    })
  }

  function sendGeneration(fields: RequestFields, signal: AbortSignal): Promise<Response> {
    return post('/images/generations', JSON.stringify(fields), signal, {
      'Content-Type': 'application/json',
    })
  }

  function sendEdit(
    fields: RequestFields,
    referenceImages: File[],
    signal: AbortSignal,
  ): Promise<Response> {
    return post('/images/edits', editForm(fields, referenceImages), signal)
  }

  async function generate(
    {
      prompt,
      referenceImages,
      outputSize,
      generationQuality,
      transparentBackground,
    }: ProviderGenerationRequest,
    signal: AbortSignal,
  ): Promise<GeneratedImage> {
    const { width, height } = generationSize(model, outputSize)
    const fields = {
      model,
      prompt,
      n: 1,
      size: `${width}x${height}`,
      ...(generationQuality !== 'auto' && { quality: generationQuality }),
      ...(transparentBackground && { background: 'transparent' }),
    }

    const response =
      referenceImages.length > 0
        ? await sendEdit(fields, referenceImages, signal)
        : await sendGeneration(fields, signal)

    if (!response.ok) {
      throw await apiError(response)
    }

    const { data, usage } = await parseImagesResponse(response)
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

    const { data } = await parseModelsResponse(response)

    return data.map((listed) => ({
      id: listed.id,
      shutdownDate: listed.shutdown_date ?? undefined,
    }))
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
