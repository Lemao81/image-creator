import type { LeftOutReason, ReferenceImageSelection } from '@/types'
import { maxReferenceImageCount, referenceImageSizeLimit } from '~/constants'

export const emptyReferenceImageSelection: ReferenceImageSelection = {
  referenceImages: [],
  leftOut: [],
}

export const leftOutReasonLabels: Record<LeftOutReason, string> = {
  'unsupported-type': 'not a PNG, JPEG or WebP file',
  'too-large': `${referenceImageSizeLimit / 1_000_000} MB or larger`,
  'limit-reached': `limit of ${maxReferenceImageCount} Reference images reached`,
}
