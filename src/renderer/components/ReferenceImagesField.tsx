import { ImagePlusIcon, XIcon } from 'lucide-react'
import type { Dispatch, JSX, SetStateAction } from 'react'
import { ReferenceImageList } from '@/components/ReferenceImageList'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { appendReferenceImages } from '@/utils/reference-image-helpers'

type ReferenceImagesFieldProps = {
  referenceImages: string[]
  onReferenceImagesChange: Dispatch<SetStateAction<string[]>>
}

export function ReferenceImagesField({
  referenceImages,
  onReferenceImagesChange,
}: ReferenceImagesFieldProps): JSX.Element {
  const attached = referenceImages.length > 0

  async function handleAdd(): Promise<void> {
    const picked = await window.bridge.pickReferenceImages()
    onReferenceImagesChange((i) => appendReferenceImages(i, picked))
  }

  function handleRemove(filePath: string): void {
    onReferenceImagesChange((i) => i.filter((p) => p !== filePath))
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
            onClick={() => onReferenceImagesChange([])}
          >
            <XIcon />
          </Button>
        )}
      </div>
      {attached && <ReferenceImageList referenceImages={referenceImages} onRemove={handleRemove} />}
    </Field>
  )
}
