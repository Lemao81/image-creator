import { resolveProvider } from '#/providers'
import { errorMessage } from '#/utils/helpers'
import { latestModels } from '#/utils/model-list-helpers'
import type { ModelListFetchResult, ProviderSettingsUpdate } from '~/types'
import { addLatestModels, withStoredApiKey } from './settings-store'

export async function fetchLatestModels(
  update: ProviderSettingsUpdate,
  fakeProvider: boolean,
): Promise<ModelListFetchResult> {
  try {
    const provider = await resolveProvider(fakeProvider, () => withStoredApiKey(update))
    const models = await provider.listModels()

    return await addLatestModels(latestModels(models))
  } catch (error) {
    return { ok: false, message: errorMessage(error) }
  }
}
