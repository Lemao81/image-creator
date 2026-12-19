import { resolveProvider } from '#/providers'
import { errorMessage } from '#/utils/helpers'
import type { ConnectionTestResult, ProviderSettingsUpdate } from '~/types'
import { withStoredApiKey } from './settings-store'

export async function testConnection(
  update: ProviderSettingsUpdate,
  fakeProvider: boolean,
): Promise<ConnectionTestResult> {
  try {
    const provider = await resolveProvider(fakeProvider, () => withStoredApiKey(update))

    await provider.testConnection()

    return { ok: true }
  } catch (error) {
    return { ok: false, message: errorMessage(error) }
  }
}
