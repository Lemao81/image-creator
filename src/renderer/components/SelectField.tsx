import type { JSX } from 'react'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type SelectFieldProps<T extends string> = {
  id: string
  label: string
  optionLabels: Record<T, string>
  value: T
  onValueChange: (value: T) => void
}

export function SelectField<T extends string>({
  id,
  label,
  optionLabels,
  value,
  onValueChange,
}: SelectFieldProps<T>): JSX.Element {
  const items = (Object.entries(optionLabels) as [T, string][]).map(([option, optionLabel]) => ({
    value: option,
    label: optionLabel,
  }))

  return (
    <Field className="w-36">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        items={items}
        value={value}
        onValueChange={(selected) => selected && onValueChange(selected)}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}
