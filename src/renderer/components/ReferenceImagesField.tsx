import { ImagePlusIcon, XIcon } from 'lucide-react'
import type { Dispatch, JSX, SetStateAction } from 'react'
import { LeftOutFilesHint } from '@/components/LeftOutFilesHint'
import { ReferenceImageList } from '@/components/ReferenceImageList'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { emptyReferenceImageSelection } from '@/constants'
import type { ReferenceImageSelection } from '@/types'
import { attachReferenceImages } from '@/utils/reference-image-helpers'

type ReferenceImagesFieldProps = {
  selection: ReferenceImageSelection
  onSelectionChange: Dispatch<SetStateAction<ReferenceImageSelection>>
}

export function ReferenceImagesField({
  selection,
  onSelectionChange,
}: ReferenceImagesFieldProps): JSX.Element {
  const { referenceImages, leftOut } = selection
  const attached = referenceImages.length > 0

  async function handleAdd(): Promise<void> {
    const picked = await window.bridge.pickReferenceImages()

    if (picked.length > 0) {
      onSelectionChange((current) => attachReferenceImages(current.referenceImages, picked))
    }
  }

  function handleRemove(filePath: string): void {
    onSelectionChange((current) => ({
      ...current,
      referenceImages: current.referenceImages.filter((attachedPath) => attachedPath !== filePath),
    }))
  }

  return (
    <Field>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => handleAdd().catch(console.error)}
        >
          <ImagePlusIcon data-icon="inline-start" />
          Add reference images
        </Button>
        {attached && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Clear reference images"
            onClick={() => onSelectionChange(emptyReferenceImageSelection)}
          >
            <XIcon />
          </Button>
        )}
      </div>
      {attached && <ReferenceImageList referenceImages={referenceImages} onRemove={handleRemove} />}
      {leftOut.length > 0 && <LeftOutFilesHint leftOut={leftOut} />}
    </Field>
  )
}
