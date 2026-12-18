import { expect, test } from 'vitest'
import { customSizeModels, customSizeRules, defaultGenerationSize } from '#/constants'
import type { GenerationSize } from '#/types'
import { generationSize } from '#/utils/generation-size-helpers'

const sweepValues = Array.from({ length: 100 }, (_, index) => 1 + index * 41)

function withinRules({ width, height }: GenerationSize): boolean {
  const { step, maxAspectRatio, maxEdge, minPixelCount, maxPixelCount } = customSizeRules

  return (
    width % step === 0 &&
    height % step === 0 &&
    Math.max(width, height) <= maxEdge &&
    Math.max(width, height) <= Math.min(width, height) * maxAspectRatio &&
    width * height >= minPixelCount &&
    width * height <= maxPixelCount
  )
}

test.each(['my-image-model', 'gpt-image-1'])('%s gets the default generation size', (model) => {
  expect(generationSize(model, { width: 512, height: 256 })).toEqual(defaultGenerationSize)
})

test.each([
  [1024, 1024, 1024, 1024],
  [1920, 1080, 1936, 1088],
  [256, 512, 576, 1152],
  [16, 16, 816, 816],
  [64, 16, 1440, 480],
  [4096, 4096, 2880, 2880],
  [4096, 2048, 3840, 1920],
  [3000, 100, 3024, 1008],
  [100, 4096, 1280, 3840],
])('custom size models turn %ix%i into %ix%i', (width, height, expectedWidth, expectedHeight) => {
  for (const model of customSizeModels) {
    expect(generationSize(model, { width, height })).toEqual({
      width: expectedWidth,
      height: expectedHeight,
    })
  }
})

test('custom size models keep every size within the rules', () => {
  for (const width of sweepValues) {
    for (const height of sweepValues) {
      const size = generationSize(customSizeModels[0], { width, height })

      expect(withinRules(size), `${width}x${height} → ${size.width}x${size.height}`).toBe(true)
    }
  }
})
