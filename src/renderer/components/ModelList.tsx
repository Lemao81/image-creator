import type { JSX } from 'react'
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
  async function handleRemove(name: string): Promise<void> {
    try {
      onEntriesChange(await window.bridge.removeModelListEntry(name))
    } catch (e) {
      onError(e)
    }
  }

  return (
    <FieldSet>
      <FieldLegend id="model-list">Model list</FieldLegend>
      <ModelListEntries entries={entries} onRemove={(n) => void handleRemove(n)} />
      <ModelListAddForm onAdded={onEntriesChange} onError={onError} />
    </FieldSet>
  )
}
