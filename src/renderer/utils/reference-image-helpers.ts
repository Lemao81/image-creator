import { leftOutReasonLabels } from '@/constants'
import type { LeftOutReason, LeftOutReferenceImage, ReferenceImageSelection } from '@/types'
import {
  maxReferenceImageCount,
  referenceImageContentTypes,
  referenceImageSizeLimit,
} from '~/constants'
import type { PickedReferenceImage } from '~/types'

function hasSupportedType(filePath: string): boolean {
  const extension = /.\.([^.]+)$/.exec(referenceImageFilename(filePath))?.[1] ?? ''

  return referenceImageContentTypes.has(extension.toLowerCase())
}

function leftOutReason(
  { filePath, size }: PickedReferenceImage,
  attachedCount: number,
): LeftOutReason | null {
  if (!hasSupportedType(filePath)) {
    return 'unsupported-type'
  }

  if (size >= referenceImageSizeLimit) {
    return 'too-large'
  }

  return attachedCount >= maxReferenceImageCount ? 'limit-reached' : null
}

export function referenceImageFilename(filePath: string): string {
  return filePath.slice(Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\')) + 1)
}

export function attachReferenceImages(
  attached: string[],
  picked: PickedReferenceImage[],
): ReferenceImageSelection {
  const referenceImages = [...attached]
  const leftOut: LeftOutReferenceImage[] = []

  for (const file of picked) {
    const { filePath } = file

    if (referenceImages.includes(filePath)) {
      continue
    }

    const reason = leftOutReason(file, referenceImages.length)

    if (reason === null) {
      referenceImages.push(filePath)
    } else {
      leftOut.push({ filePath, reason })
    }
  }

  return { referenceImages, leftOut }
}

export function formatLeftOutReferenceImage({ filePath, reason }: LeftOutReferenceImage): string {
  return `${referenceImageFilename(filePath)}: ${leftOutReasonLabels[reason]}`
}
