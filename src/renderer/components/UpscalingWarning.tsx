import type { JSX } from 'react'
import { MessageAlert } from '@/components/MessageAlert'
import type { OutputSize } from '~/types'

type UpscalingWarningProps = {
  outputSize: OutputSize
}

export function UpscalingWarning({ outputSize }: UpscalingWarningProps): JSX.Element {
  return (
    <MessageAlert kind="warning" title="Output will be upscaled">
      The Candidate has fewer pixels than {outputSize.width}×{outputSize.height} at this aspect
      ratio, so the Output file may look blurry.
    </MessageAlert>
  )
}
