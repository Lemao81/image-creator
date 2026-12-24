import type { JSX } from 'react'
import { MessageAlert } from '@/components/MessageAlert'
import type { LeftOutReferenceImage } from '@/types'
import { formatLeftOutReferenceImage } from '@/utils/reference-image-helpers'

type LeftOutFilesHintProps = {
  leftOut: LeftOutReferenceImage[]
}

export function LeftOutFilesHint({ leftOut }: LeftOutFilesHintProps): JSX.Element {
  return (
    <MessageAlert kind="warning" title="Some files were left out">
      <ul aria-label="Left-out files" className="flex list-disc flex-col gap-1 pl-4">
        {leftOut.map((file) => (
          <li key={file.filePath} className="wrap-anywhere">
            {formatLeftOutReferenceImage(file)}
          </li>
        ))}
      </ul>
    </MessageAlert>
  )
}
