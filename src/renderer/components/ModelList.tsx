import { type JSX, useId } from 'react'
import { ModelListAddForm } from '@/components/ModelListAddForm'
import { ModelListEntries } from '@/components/ModelListEntries'
import { ModelListFetch } from '@/components/ModelListFetch'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import type { ModelListEntry, ModelListFetchResult } from '~/types'

type ModelListProps = {
  entries: ModelListEntry[]
  fetching: boolean
  fetchResult: ModelListFetchResult | null
  onFetch: () => void
  onEntriesChange: (entries: ModelListEntry[]) => void
  onError: (error: unknown) => void
}

export function ModelList({
  entries,
  fetching,
  fetchResult,
  onFetch,
  onEntriesChange,
  onError,
}: ModelListProps): JSX.Element {
  const legendId = useId()

  async function handleRemove(name: string): Promise<void> {
    try {
      const remaining = await window.bridge.removeModelListEntry(name)
      onEntriesChange(remaining)
    } catch (error) {
      onError(error)
    }
  }

  return (
    <FieldSet>
      <FieldLegend id={legendId}>Model list</FieldLegend>
      <ModelListEntries
        labelId={legendId}
        entries={entries}
        onRemove={(name) => void handleRemove(name)}
      />
      <ModelListFetch fetching={fetching} result={fetchResult} onFetch={onFetch} />
      <ModelListAddForm onAdded={onEntriesChange} onError={onError} />
    </FieldSet>
  )
}
