import type { JSX } from 'react'
import { MessageAlert } from '@/components/MessageAlert'

export function JpegTransparencyHint(): JSX.Element {
  return (
    <MessageAlert kind="info" title="JPEG has no transparency">
      The Candidate has transparent areas, which turn white in a JPEG Output file.
    </MessageAlert>
  )
}
