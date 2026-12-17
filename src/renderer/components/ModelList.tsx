import { type JSX, useId } from 'react'
import { ModelListAddForm } from '@/components/ModelListAddForm'
import { ModelListEntries } from '@/components/ModelListEntries'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import type { ModelListEntry } from '~/types'

type ModelListProps = {
  entries: ModelListEntry[]
  onEntriesChange: (entries: ModelListEntry[]) => void
  onError: (error: unknown) => void
}

export function ModelList({ entries, onEntriesChange, onError }: ModelListProps): JSX.Element {
  const legendId = useId()

  async function handleRemove(name: string): Promise<void> {
    try {
      onEntriesChange(await window.bridge.removeModelListEntry(name))
    } catch (e) {
      onError(e)
    }
  }

  return (
    <FieldSet>
      <FieldLegend id={legendId}>Model list</FieldLegend>
      <ModelListEntries
        labelId={legendId}
        entries={entries}
        onRemove={(n) => void handleRemove(n)}
      />
      <ModelListAddForm onAdded={onEntriesChange} onError={onError} />
    </FieldSet>
  )
}
