import path from 'node:path'
import type { FakeListedModel, FakeTokenUsage } from '../types'

export const rotatingImageNames = ['candidate.png', 'other-candidate.png']

export const transparentImageName = 'transparent-candidate.png'

function fixtureImagePath(imageName: string): string {
  return path.join(__dirname, '..', '..', '..', 'fixtures', 'images', imageName)
}

export const fixtureImagePaths = [...rotatingImageNames, transparentImageName].map(fixtureImagePath)

export const firstServedImagePath = fixtureImagePath(rotatingImageNames[0])

export const transparentImagePath = fixtureImagePath(transparentImageName)

export const unsupportedFilePath = path.join(__dirname, '..', 'files', 'notes.txt')

export const fakeApiKey = 'sk-test'

export const wrongApiKey = 'sk-wrong'

export const fakeModel = 'gpt-image-2.6-flare'

export const samplePrompt = 'A watercolour fox in a snowy forest'

export const samplePromptSlug = 'a-watercolour-fox-in-a-snowy-forest'

export const otherSamplePrompt = 'A pencil sketch of a lighthouse at dusk'

export const otherSamplePromptSlug = 'a-pencil-sketch-of-a-lighthouse-at-dusk'

export const defaultTokenUsage: FakeTokenUsage = {
  textInput: 20,
  imageInput: 0,
  imageOutput: 1056,
}

export const mixedModels: FakeListedModel[] = [
  { id: 'gpt-5.5' },
  { id: 'gpt-image-2.5-flare' },
  { id: 'gpt-image-2.5-sunburst' },
  { id: 'gpt-image-2.6-sunburst' },
  { id: 'gpt-image-2.6-flare-2026-11-20' },
  { id: 'gpt-image-2.6-preview', shutdown_date: '2027-03-31' },
  { id: 'gpt-image-2.6-flare' },
  { id: 'text-embedding-3-large' },
]
