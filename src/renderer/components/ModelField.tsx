import { ChevronDownIcon } from 'lucide-react'
import { type JSX, useRef } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { modelPresets } from '~/constants'

type ModelFieldProps = {
  value: string
  onValueChange: (value: string) => void
}

export function ModelField({ value, onValueChange }: ModelFieldProps): JSX.Element {
  const fieldRef = useRef<HTMLDivElement>(null)

  return (
    <Field>
      <FieldLabel htmlFor="model">Model</FieldLabel>
      <InputGroup ref={fieldRef}>
        <InputGroupInput
          id="model"
          type="text"
          value={value}
          placeholder="gpt-image-2.6-flare"
          onChange={(e) => onValueChange(e.target.value)}
        />
        <InputGroupAddon align="inline-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<InputGroupButton size="icon-xs" aria-label="Model presets" />}
            >
              <ChevronDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent anchor={fieldRef} align="end">
              <DropdownMenuRadioGroup value={value} onValueChange={(v) => onValueChange(String(v))}>
                {modelPresets.map((p) => (
                  <DropdownMenuRadioItem key={p.model} value={p.model} closeOnClick>
                    {p.model} <span className="text-muted-foreground">({p.use})</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  )
}
