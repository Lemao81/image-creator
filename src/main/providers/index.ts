import type { DecryptedProviderSettings, ImageProvider } from '#/types'
import { createFakeProvider } from './fake'
import { createOpenAiCompatibleProvider } from './openai-compatible'

export async function resolveProvider(
  fakeProvider: boolean,
  loadSettings: () => Promise<DecryptedProviderSettings>,
): Promise<ImageProvider> {
  if (fakeProvider) {
    return createFakeProvider()
  }

  const settings = await loadSettings()

  return createOpenAiCompatibleProvider(settings)
}
