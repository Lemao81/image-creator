import type { JSX } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { referenceImageFilename } from '@/utils/reference-image-helpers'

type ReferenceImageListProps = {
  referenceImages: string[]
}

export function ReferenceImageList({ referenceImages }: ReferenceImageListProps): JSX.Element {
  return (
    <ol aria-label="Reference images" className="flex list-decimal flex-col gap-1 pl-6 text-sm">
      {referenceImages.map((filePath) => (
        <li key={filePath}>
          <Tooltip>
            <TooltipTrigger type="button" className="text-left break-all">
              {referenceImageFilename(filePath)}
            </TooltipTrigger>
            <TooltipContent>
              <span className="break-all">{filePath}</span>
            </TooltipContent>
          </Tooltip>
        </li>
      ))}
    </ol>
  )
}
