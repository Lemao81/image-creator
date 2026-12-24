import { type JSX, type SubmitEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { ModelListEntry } from '~/types'

type ModelListAddFormProps = {
  onAdded: (entries: ModelListEntry[]) => void
  onError: (error: unknown) => void
}

export function ModelListAddForm({ onAdded, onError }: ModelListAddFormProps): JSX.Element {
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [hint, setHint] = useState<string | null>(null)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    try {
      const result = await window.bridge.addModelListEntry({ name, note })
      if (!result.ok) {
        setHint(result.message)

        return
      }

      onAdded(result.modelList)
      setName('')
      setNote('')
    } catch (error) {
      onError(error)
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)}>
      <FieldGroup className="gap-3">
        <Field data-invalid={hint !== null}>
          <FieldLabel htmlFor="model-list-name">Model name</FieldLabel>
          <Input
            id="model-list-name"
            type="text"
            value={name}
            aria-invalid={hint !== null}
            onChange={(event) => {
              setName(event.target.value)
              setHint(null)
            }}
          />
          {hint && <FieldError>{hint}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor="model-list-note">Note (optional)</FieldLabel>
          <Input
            id="model-list-note"
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>
        <Field orientation="horizontal">
          <Button type="submit" variant="outline" disabled={name.trim() === ''}>
            Add
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
