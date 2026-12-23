import { setTimeout } from 'node:timers/promises'
import type {
  GeneratedImage,
  ImageProvider,
  ListedModel,
  ProviderGenerationRequest,
  TokenUsage,
} from '#/types'
import candidateImage from '../../../fixtures/images/candidate.png?inline'
import otherCandidateImage from '../../../fixtures/images/other-candidate.png?inline'
import transparentCandidateImage from '../../../fixtures/images/transparent-candidate.png?inline'

const generationDelayMs = 1500

const pricedModel = 'gpt-image-2.6-flare'

const tokensPerReferenceImage = 500

const listedModels: ListedModel[] = [
  { id: 'gpt-5.5' },
  { id: 'gpt-image-2.5-flare' },
  { id: 'gpt-image-2.6-flare' },
  { id: 'gpt-image-2.6-flare-2026-11-20' },
  { id: 'gpt-image-2.6-sunburst' },
  { id: 'gpt-image-2.6-preview', shutdownDate: '2027-03-31' },
  { id: 'gpt-image-2.6-fake' },
]

function decodeDataUrl(dataUrl: string): Buffer<ArrayBuffer> {
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64')
}

const images = [candidateImage, otherCandidateImage].map(decodeDataUrl)

const transparentImage = decodeDataUrl(transparentCandidateImage)

let generationCount = 0

function nextImage(transparentBackground: boolean): Buffer<ArrayBuffer> {
  if (transparentBackground) {
    return transparentImage
  }

  const image = images[generationCount % images.length]
  generationCount += 1

  return image
}

function tokenUsage(referenceImageCount: number): TokenUsage {
  return {
    textInput: 20,
    imageInput: referenceImageCount * tokensPerReferenceImage,
    imageOutput: 1056,
  }
}

export function createFakeProvider(): ImageProvider {
  async function generate(
    { transparentBackground, referenceImages }: ProviderGenerationRequest,
    signal: AbortSignal,
  ): Promise<GeneratedImage> {
    await setTimeout(generationDelayMs, undefined, { signal })

    return {
      image: nextImage(transparentBackground),
      model: pricedModel,
      usage: tokenUsage(referenceImages.length),
    }
  }

  async function testConnection(): Promise<void> {}

  async function listModels(): Promise<ListedModel[]> {
    return listedModels
  }

  return {
    generate,
    testConnection,
    listModels,
  }
}
