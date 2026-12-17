import { XIcon } from 'lucide-react'
import type { JSX } from 'react'
import { ModelListEntryLabel } from '@/components/ModelListEntryLabel'
import { Button } from '@/components/ui/button'
import type { ModelListEntry } from '~/types'

type ModelListEntriesProps = {
  entries: ModelListEntry[]
  onRemove: (name: string) => void
}

export function ModelListEntries({ entries, onRemove }: ModelListEntriesProps): JSX.Element {
  return (
    <ul aria-labelledby="model-list" className="flex flex-col gap-1 text-sm">
      {entries.map((entry) => (
        <li key={entry.name} className="flex items-center justify-between gap-2">
          <ModelListEntryLabel entry={entry} />
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Remove ${entry.name}`}
            onClick={() => onRemove(entry.name)}
          >
            <XIcon />
          </Button>
        </li>
      ))}
    </ul>
  )
}
