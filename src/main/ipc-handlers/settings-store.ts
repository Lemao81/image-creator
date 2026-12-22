import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { app, type Rectangle, safeStorage } from 'electron'
import { startingModelList } from '#/constants'
import type {
  DecryptedProviderSettings,
  ListedModel,
  StoredProviderSettings,
  StoredSettings,
} from '#/types'
import { replaceFile } from '#/utils/file-helpers'
import { missingModelNames } from '#/utils/model-list-helpers'
import type {
  GenerationQuality,
  ModelListAddResult,
  ModelListEntry,
  ModelListFetchResult,
  OutputFormat,
  OutputSize,
  ProviderSettings,
  ProviderSettingsUpdate,
} from '~/types'

function settingsFilePath(): string {
  return path.join(app.getPath('userData'), 'settings.json')
}

async function readSettings(): Promise<StoredSettings> {
  try {
    const file = await readFile(settingsFilePath(), 'utf8')

    return JSON.parse(file) as StoredSettings
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return {}
    }

    throw error
  }
}

let pendingUpdate: Promise<unknown> = Promise.resolve()

async function writeSettings(settings: StoredSettings): Promise<void> {
  const filePath = settingsFilePath()
  const temporaryPath = `${filePath}.tmp`

  await writeFile(temporaryPath, JSON.stringify(settings, null, 2))
  await replaceFile(temporaryPath, filePath)
}

function updateSettings<Updated extends StoredSettings>(
  change: (settings: StoredSettings) => Updated,
): Promise<Updated> {
  const update = pendingUpdate.then(async () => {
    const settings = await readSettings()
    const updated = change(settings)
    await writeSettings(updated)

    return updated
  })

  pendingUpdate = update.catch(() => undefined)

  return update
}

function encryptApiKey(apiKey: string): string {
  return safeStorage.encryptString(apiKey).toString('base64')
}

function decryptApiKey(encryptedApiKey: string): string {
  return safeStorage.decryptString(Buffer.from(encryptedApiKey, 'base64'))
}

function toProviderSettings(stored: StoredProviderSettings): ProviderSettings {
  return {
    baseUrl: stored.baseUrl,
    model: stored.model,
    hasApiKey: stored.encryptedApiKey !== undefined,
  }
}

function modelListFrom(settings: StoredSettings): ModelListEntry[] {
  return settings.modelList ?? startingModelList
}

async function loadStoredApiKey(): Promise<string> {
  const { provider } = await readSettings()

  return provider?.encryptedApiKey ? decryptApiKey(provider.encryptedApiKey) : ''
}

export async function loadProviderSettings(): Promise<ProviderSettings | null> {
  const { provider } = await readSettings()

  return provider ? toProviderSettings(provider) : null
}

export async function loadDecryptedProviderSettings(): Promise<DecryptedProviderSettings> {
  const { provider } = await readSettings()
  if (!provider) {
    throw new Error('No Provider settings saved')
  }

  return {
    baseUrl: provider.baseUrl,
    model: provider.model,
    apiKey: provider.encryptedApiKey ? decryptApiKey(provider.encryptedApiKey) : '',
  }
}

export async function withStoredApiKey(
  update: ProviderSettingsUpdate,
): Promise<DecryptedProviderSettings> {
  return { ...update, apiKey: update.apiKey || (await loadStoredApiKey()) }
}

export async function saveProviderSettings(
  update: ProviderSettingsUpdate,
): Promise<ProviderSettings> {
  const encryptedApiKey = update.apiKey ? encryptApiKey(update.apiKey) : undefined
  const { provider } = await updateSettings((settings) => ({
    ...settings,
    provider: {
      baseUrl: update.baseUrl,
      model: update.model,
      encryptedApiKey: encryptedApiKey ?? settings.provider?.encryptedApiKey,
    },
  }))

  return toProviderSettings(provider)
}

export async function loadModelList(): Promise<ModelListEntry[]> {
  const settings = await readSettings()

  return modelListFrom(settings)
}

export async function addModelListEntry(entry: ModelListEntry): Promise<ModelListAddResult> {
  const name = entry.name.trim()
  const note = entry.note?.trim()
  const added: ModelListEntry = note ? { name, note } : { name }
  let duplicate = false
  const { modelList } = await updateSettings((settings) => {
    const current = modelListFrom(settings)
    duplicate = current.some((e) => e.name === name)

    return { ...settings, modelList: duplicate ? current : [...current, added] }
  })

  return duplicate
    ? { ok: false, message: `${name} is already in the Model list` }
    : { ok: true, modelList }
}

export async function addLatestModels(latest: ListedModel[]): Promise<ModelListFetchResult> {
  let added: string[] = []
  const { modelList } = await updateSettings((settings) => {
    const current = modelListFrom(settings)
    added = missingModelNames(latest, current)

    return { ...settings, modelList: [...current, ...added.map((n) => ({ name: n }))] }
  })

  return {
    ok: true,
    modelList,
    added,
  }
}

export async function removeModelListEntry(name: string): Promise<ModelListEntry[]> {
  const { modelList } = await updateSettings((settings) => ({
    ...settings,
    modelList: modelListFrom(settings).filter((e) => e.name !== name),
  }))

  return modelList
}

export async function loadSaveFolder(): Promise<string | undefined> {
  const { saveFolder } = await readSettings()

  return saveFolder
}

export async function storeSaveFolder(saveFolder: string): Promise<void> {
  await updateSettings((s) => ({ ...s, saveFolder }))
}

export async function loadOutputSize(): Promise<OutputSize | null> {
  const { outputSize } = await readSettings()

  return outputSize ?? null
}

export async function storeOutputSize(outputSize: OutputSize): Promise<void> {
  await updateSettings((s) => ({ ...s, outputSize }))
}

export async function loadOutputFormat(): Promise<OutputFormat | null> {
  const { outputFormat } = await readSettings()

  return outputFormat ?? null
}

export async function storeOutputFormat(outputFormat: OutputFormat): Promise<void> {
  await updateSettings((s) => ({ ...s, outputFormat }))
}

export async function loadGenerationQuality(): Promise<GenerationQuality | null> {
  const { generationQuality } = await readSettings()

  return generationQuality ?? null
}

export async function storeGenerationQuality(generationQuality: GenerationQuality): Promise<void> {
  await updateSettings((s) => ({ ...s, generationQuality }))
}

export async function loadTransparentBackground(): Promise<boolean | null> {
  const { transparentBackground } = await readSettings()

  return transparentBackground ?? null
}

export async function storeTransparentBackground(transparentBackground: boolean): Promise<void> {
  await updateSettings((s) => ({ ...s, transparentBackground }))
}

export async function loadWindowBounds(): Promise<Rectangle | null> {
  const { windowBounds } = await readSettings()

  return windowBounds ?? null
}

export async function storeWindowBounds(windowBounds: Rectangle): Promise<void> {
  await updateSettings((s) => ({ ...s, windowBounds }))
}
