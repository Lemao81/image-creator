import { ChevronDownIcon } from 'lucide-react'
import { type JSX, useRef } from 'react'
import { ModelListEntryLabel } from '@/components/ModelListEntryLabel'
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
import type { ModelListEntry } from '~/types'

type ModelFieldProps = {
  value: string
  modelList: ModelListEntry[]
  onValueChange: (value: string) => void
}

export function ModelField({ value, modelList, onValueChange }: ModelFieldProps): JSX.Element {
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
          onChange={(event) => onValueChange(event.target.value)}
        />
        <InputGroupAddon align="inline-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<InputGroupButton size="icon-xs" aria-label="Choose model" />}
            >
              <ChevronDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent anchor={fieldRef} align="end">
              <DropdownMenuRadioGroup
                value={value}
                onValueChange={(selected) => onValueChange(String(selected))}
              >
                {modelList.map((entry) => (
                  <DropdownMenuRadioItem key={entry.name} value={entry.name} closeOnClick>
                    <ModelListEntryLabel entry={entry} />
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
