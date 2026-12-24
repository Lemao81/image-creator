import { XIcon } from 'lucide-react'
import type { JSX } from 'react'
import { ReferenceImageLabel } from '@/components/ReferenceImageLabel'
import { Button } from '@/components/ui/button'
import { referenceImageFilename } from '@/utils/reference-image-helpers'

type ReferenceImageListProps = {
  referenceImages: string[]
  onRemove: (filePath: string) => void
}

export function ReferenceImageList({
  referenceImages,
  onRemove,
}: ReferenceImageListProps): JSX.Element {
  return (
    <ol aria-label="Reference images" className="flex list-decimal flex-col gap-1 pl-6 text-sm">
      {referenceImages.map((filePath) => (
        <li key={filePath}>
          <div className="flex items-center justify-between gap-2">
            <ReferenceImageLabel filePath={filePath} />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Remove ${referenceImageFilename(filePath)}`}
              onClick={() => onRemove(filePath)}
            >
              <XIcon />
            </Button>
          </div>
        </li>
      ))}
    </ol>
  )
}
