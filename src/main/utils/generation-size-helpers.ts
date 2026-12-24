import { customSizeModels, customSizeRules, defaultGenerationSize } from '#/constants'
import type { GenerationSize } from '#/types'
import type { OutputSize } from '~/types'

function pixelCount(size: GenerationSize): number {
  return size.width * size.height
}

function covers(size: GenerationSize, outputSize: OutputSize): boolean {
  return size.width >= outputSize.width && size.height >= outputSize.height
}

function withinCustomSizeRules(size: GenerationSize): boolean {
  const { maxEdge, minPixelCount, maxPixelCount } = customSizeRules

  return (
    Math.max(size.width, size.height) <= maxEdge &&
    pixelCount(size) >= minPixelCount &&
    pixelCount(size) <= maxPixelCount
  )
}

function customSizes(outputSize: OutputSize): GenerationSize[] {
  const { step, maxAspectRatio, maxEdge } = customSizeRules
  const longEdge = Math.max(outputSize.width, outputSize.height)
  const shortEdge = Math.min(outputSize.width, outputSize.height)
  const landscape = outputSize.width >= outputSize.height

  return Array.from({ length: maxEdge / step }, (_, index) => {
    const short = (index + 1) * step
    const long = Math.min(
      Math.ceil((short * longEdge) / (shortEdge * step)) * step,
      short * maxAspectRatio,
    )

    return landscape ? { width: long, height: short } : { width: short, height: long }
  })
}

function customGenerationSize(outputSize: OutputSize): GenerationSize {
  const sizes = customSizes(outputSize).filter(withinCustomSizeRules)

  return sizes.find((size) => covers(size, outputSize)) ?? sizes[sizes.length - 1]
}

export function generationSize(model: string, outputSize: OutputSize): GenerationSize {
  return customSizeModels.includes(model) ? customGenerationSize(outputSize) : defaultGenerationSize
}
