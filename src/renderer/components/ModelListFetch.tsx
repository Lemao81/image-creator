import { CircleAlertIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { modelListFetchHint } from '@/utils/model-list-helpers'
import type { ModelListFetchResult } from '~/types'

type ModelListFetchProps = {
  fetching: boolean
  result: ModelListFetchResult | null
  onFetch: () => void
}

export function ModelListFetch({ fetching, result, onFetch }: ModelListFetchProps): JSX.Element {
  return (
    <>
      <Field orientation="horizontal">
        <Button variant="outline" disabled={fetching} onClick={onFetch}>
          Fetch latest models
        </Button>
        {result?.ok === true && (
          <span role="status" className="text-sm text-muted-foreground">
            {modelListFetchHint(result.added)}
          </span>
        )}
      </Field>
      {result?.ok === false && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Fetching latest models failed</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      )}
    </>
  )
}
