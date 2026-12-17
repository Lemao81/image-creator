import type { JSX } from 'react'
import { ModelListEntryLabel } from '@/components/ModelListEntryLabel'
import { FieldLegend, FieldSet } from '@/components/ui/field'
import type { ModelListEntry } from '~/types'

type ModelListProps = {
  entries: ModelListEntry[]
}

export function ModelList({ entries }: ModelListProps): JSX.Element {
  return (
    <FieldSet>
      <FieldLegend id="model-list">Model list</FieldLegend>
      <ul aria-labelledby="model-list" className="flex flex-col gap-1 text-sm">
        {entries.map((e) => (
          <li key={e.name}>
            <ModelListEntryLabel entry={e} />
          </li>
        ))}
      </ul>
    </FieldSet>
  )
}
