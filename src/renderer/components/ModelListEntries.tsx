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
      {entries.map((e) => (
        <li key={e.name} className="flex items-center justify-between gap-2">
          <ModelListEntryLabel entry={e} />
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Remove ${e.name}`}
            onClick={() => onRemove(e.name)}
          >
            <XIcon />
          </Button>
        </li>
      ))}
    </ul>
  )
}
