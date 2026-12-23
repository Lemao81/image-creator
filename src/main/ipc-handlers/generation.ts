import { resolveProvider } from '#/providers'
import { estimateCost } from '#/utils/cost-estimate-helpers'
import { errorMessage } from '#/utils/helpers'
import { readReferenceImages } from '#/utils/reference-image-helpers'
import type { GenerationRequest, GenerationResult } from '~/types'
import { loadDecryptedProviderSettings } from './settings-store'

let runningGeneration: AbortController | null = null

export async function generate(
  request: GenerationRequest,
  fakeProvider: boolean,
): Promise<GenerationResult> {
  const controller = new AbortController()
  runningGeneration = controller

  try {
    const referenceImages = await readReferenceImages(request.referenceImages, controller.signal)
    const provider = await resolveProvider(fakeProvider, loadDecryptedProviderSettings)
    const { image, model, usage } = await provider.generate(
      { ...request, referenceImages },
      controller.signal,
    )

    const candidate = {
      image,
      prompt: request.prompt,
      costEstimate: estimateCost(model, usage),
    }

    return { ok: true, candidate }
  } catch (error) {
    return { ok: false, message: errorMessage(error) }
  } finally {
    if (runningGeneration === controller) {
      runningGeneration = null
    }
  }
}

export function cancelGeneration(): void {
  runningGeneration?.abort()
}
