import type { JSX } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { referenceImageFilename } from '@/utils/reference-image-helpers'

type ReferenceImageLabelProps = {
  filePath: string
}

export function ReferenceImageLabel({ filePath }: ReferenceImageLabelProps): JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger type="button" className="text-left break-all">
        {referenceImageFilename(filePath)}
      </TooltipTrigger>
      <TooltipContent>
        <span className="break-all">{filePath}</span>
      </TooltipContent>
    </Tooltip>
  )
}
