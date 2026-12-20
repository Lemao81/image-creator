import { resolveProvider } from '#/providers'
import { estimateCost } from '#/utils/cost-estimate-helpers'
import { errorMessage } from '#/utils/helpers'
import type { GenerationResult, OutputSize } from '~/types'
import { loadDecryptedProviderSettings } from './settings-store'

let runningGeneration: AbortController | null = null

export async function generate(
  prompt: string,
  outputSize: OutputSize,
  transparentBackground: boolean,
  fakeProvider: boolean,
): Promise<GenerationResult> {
  const controller = new AbortController()
  runningGeneration = controller

  try {
    const provider = await resolveProvider(fakeProvider, loadDecryptedProviderSettings)
    const { image, model, usage } = await provider.generate(
      prompt,
      outputSize,
      transparentBackground,
      controller.signal,
    )

    const candidate = {
      image,
      prompt,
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
