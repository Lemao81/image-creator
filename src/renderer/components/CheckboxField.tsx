import type { JSX } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel } from '@/components/ui/field'

type CheckboxFieldProps = {
  id: string
  label: string
  checked: boolean
  disabled?: boolean
  onCheckedChange: (checked: boolean) => void
}

export function CheckboxField({
  id,
  label,
  checked,
  disabled = false,
  onCheckedChange,
}: CheckboxFieldProps): JSX.Element {
  return (
    <Field orientation="horizontal" data-disabled={disabled} className="h-8 w-auto self-end">
      <Checkbox id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
    </Field>
  )
}
