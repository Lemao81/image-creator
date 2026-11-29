import {
  customSizeModels,
  customSizeRules,
  defaultGenerationSize,
  modelGenerationSizes,
} from '#/constants'
import type { GenerationSize } from '#/types'
import type { OutputSize } from '~/types'

function aspectRatioDistance(size: GenerationSize, outputSize: OutputSize): number {
  return Math.abs(
    Math.log(size.width / size.height) - Math.log(outputSize.width / outputSize.height),
  )
}

function pixelCount(size: GenerationSize): number {
  return size.width * size.height
}

function covers(size: GenerationSize, outputSize: OutputSize): boolean {
  return size.width >= outputSize.width && size.height >= outputSize.height
}

function tableGenerationSize(sizes: GenerationSize[], outputSize: OutputSize): GenerationSize {
  const distance = Math.min(...sizes.map((s) => aspectRatioDistance(s, outputSize)))
  const closest = sizes
    .filter((s) => aspectRatioDistance(s, outputSize) === distance)
    .sort((a, b) => pixelCount(a) - pixelCount(b))

  return closest.find((s) => covers(s, outputSize)) ?? closest[closest.length - 1]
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

  return sizes.find((s) => covers(s, outputSize)) ?? sizes[sizes.length - 1]
}

export function generationSize(model: string, outputSize: OutputSize): GenerationSize {
  if (customSizeModels.includes(model)) {
    return customGenerationSize(outputSize)
  }

  const sizes = modelGenerationSizes[model]

  return sizes ? tableGenerationSize(sizes, outputSize) : defaultGenerationSize
}
