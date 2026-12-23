import type { Size } from 'electron'
import type { CustomSizeRules, GenerationSize, OutputFormatFile, TokenPrices } from '#/types'
import type { ModelListEntry, OutputFormat, RememberedSettingKey } from '~/types'

export const startingWindowSize: Size = { width: 1200, height: 1200 }

export const ultrawideMinAspectRatio = 2

export const windowBoundsSaveDelayMs = 500

export const customSizeModels = ['gpt-image-2.6-sunburst', 'gpt-image-2.6-flare']

export const customSizeRules: CustomSizeRules = {
  step: 16,
  maxAspectRatio: 3,
  maxEdge: 3840,
  minPixelCount: 655_360,
  maxPixelCount: 8_294_400,
}

export const startingModelList: ModelListEntry[] = [
  { name: 'gpt-image-2.6-flare', note: 'fast iteration' },
  { name: 'gpt-image-2.6-sunburst', note: 'detailed work' },
]

export const modelPrices = new Map<string, TokenPrices>([
  [
    'gpt-image-2.6-sunburst',
    {
      textInput: 5,
      imageInput: 8,
      imageOutput: 30,
    },
  ],
  [
    'gpt-image-2.6-flare',
    {
      textInput: 5,
      imageInput: 8,
      imageOutput: 30,
    },
  ],
])

export const modelPricesCheckedOn = '2026-12-01'

export const defaultGenerationSize: GenerationSize = { width: 1024, height: 1024 }

export const referenceImageContentTypes = new Map([
  ['png', 'image/png'],
  ['jpg', 'image/jpeg'],
  ['jpeg', 'image/jpeg'],
  ['webp', 'image/webp'],
])

export const icoStandardSizes = [16, 32, 48, 256]

export const compressionQuality = 90

export const outputFormatFiles: Record<OutputFormat, OutputFormatFile> = {
  png: { extension: 'png', filterName: 'PNG image' },
  jpeg: { extension: 'jpg', filterName: 'JPEG image' },
  webp: { extension: 'webp', filterName: 'WebP image' },
  ico: { extension: 'ico', filterName: 'ICO icon' },
}

export const lockedFileErrorCodes = ['EPERM', 'EACCES', 'EBUSY']

export const replaceRetryDelaysMs = [10, 20, 40, 80, 160, 200]

export const rememberedSettingKeys: Record<RememberedSettingKey, true> = {
  outputSize: true,
  outputFormat: true,
  generationQuality: true,
  transparentBackground: true,
  lossless: true,
}
