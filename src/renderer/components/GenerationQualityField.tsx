import type { JSX } from 'react'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { generationQualityLabels } from '~/constants'
import type { GenerationQuality } from '~/types'

type GenerationQualityFieldProps = {
  quality: GenerationQuality
  onQualityChange: (quality: GenerationQuality) => void
}

const generationQualityItems = Object.entries(generationQualityLabels).map(([value, label]) => ({
  value: value as GenerationQuality,
  label,
}))

export function GenerationQualityField({
  quality,
  onQualityChange,
}: GenerationQualityFieldProps): JSX.Element {
  return (
    <Field className="w-36">
      <FieldLabel htmlFor="generation-quality">Quality</FieldLabel>
      <Select
        items={generationQualityItems}
        value={quality}
        onValueChange={(q) => q && onQualityChange(q)}
      >
        <SelectTrigger id="generation-quality" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {generationQualityItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}
