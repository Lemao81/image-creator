import type { JSX } from 'react'
import type { ModelListEntry } from '~/types'

type ModelListEntryLabelProps = {
  entry: ModelListEntry
}

export function ModelListEntryLabel({ entry }: ModelListEntryLabelProps): JSX.Element {
  return (
    <span>
      {entry.name}
      {entry.note && <span className="text-muted-foreground"> ({entry.note})</span>}
    </span>
  )
}
