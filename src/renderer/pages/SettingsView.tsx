import { ArrowLeftIcon, CircleAlertIcon, CircleCheckIcon } from 'lucide-react'
import { type JSX, type SubmitEvent, useEffect, useState } from 'react'
import { ModelField } from '@/components/ModelField'
import { ModelList } from '@/components/ModelList'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { ConnectionTestResult, ModelListEntry, ModelListFetchResult } from '~/types'

type SettingsViewProps = {
  onBack: () => void
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function SettingsView({ onBack }: SettingsViewProps): JSX.Element {
  const [loaded, setLoaded] = useState(false)
  const [baseUrl, setBaseUrl] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState('')
  const [modelList, setModelList] = useState<ModelListEntry[]>([])
  const [hasApiKey, setHasApiKey] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [testing, setTesting] = useState(false)
  const [connection, setConnection] = useState<ConnectionTestResult | null>(null)
  const [fetching, setFetching] = useState(false)
  const [fetchResult, setFetchResult] = useState<ModelListFetchResult | null>(null)

  useEffect(() => {
    async function load(): Promise<void> {
      try {
        const [settings, storedModelList] = await Promise.all([
          window.bridge.loadProviderSettings(),
          window.bridge.loadModelList(),
        ])

        setModelList(storedModelList)
        if (settings) {
          setBaseUrl(settings.baseUrl)
          setModel(settings.model)
          setHasApiKey(settings.hasApiKey)
        }

        setLoaded(true)
      } catch (e) {
        setError(errorMessage(e))
      }
    }

    void load()
  }, [])

  function edit(setValue: (value: string) => void, value: string): void {
    setValue(value)
    setSaved(false)
    setConnection(null)
    setFetchResult(null)
  }

  async function handleTestConnection(): Promise<void> {
    setError(null)
    setConnection(null)
    setTesting(true)
    try {
      const result = await window.bridge.testConnection({
        baseUrl,
        apiKey,
        model,
      })

      setConnection(result)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setTesting(false)
    }
  }

  async function handleFetchLatestModels(): Promise<void> {
    setError(null)
    setFetchResult(null)
    setFetching(true)
    try {
      const result = await window.bridge.fetchLatestModels({
        baseUrl,
        apiKey,
        model,
      })

      setFetchResult(result)
      if (result.ok) {
        setModelList(result.modelList)
      }
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setFetching(false)
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError(null)
    try {
      const settings = await window.bridge.saveProviderSettings({
        baseUrl,
        apiKey,
        model,
      })

      setHasApiKey(settings.hasApiKey)
      setApiKey('')
      setSaved(true)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <main className="flex flex-col">
      <header className="flex items-center gap-2 p-2">
        <Button variant="ghost" size="icon" aria-label="Back" onClick={onBack}>
          <ArrowLeftIcon />
        </Button>
        <h1 className="font-heading text-lg font-medium">Settings</h1>
      </header>
      <div className="flex max-w-md flex-col gap-6 px-6 py-4">
        {loaded && (
          <form onSubmit={(e) => void handleSubmit(e)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="base-url">Base URL</FieldLabel>
                <Input
                  id="base-url"
                  type="url"
                  value={baseUrl}
                  placeholder="https://api.openai.com/v1"
                  onChange={(e) => edit(setBaseUrl, e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="api-key">API key</FieldLabel>
                <Input
                  id="api-key"
                  type="password"
                  value={apiKey}
                  autoComplete="off"
                  placeholder={hasApiKey ? 'Leave empty to keep the stored key' : undefined}
                  onChange={(e) => edit(setApiKey, e.target.value)}
                />
                <FieldDescription>
                  {hasApiKey ? 'An API key is set' : 'No API key set'}
                </FieldDescription>
              </Field>
              <ModelField
                value={model}
                modelList={modelList}
                onValueChange={(m) => edit(setModel, m)}
              />
              <Field orientation="horizontal">
                <Button type="submit">Save</Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={testing}
                  onClick={() => void handleTestConnection()}
                >
                  Test connection
                </Button>
                {saved && (
                  <span role="status" className="text-sm text-muted-foreground">
                    Saved
                  </span>
                )}
              </Field>
            </FieldGroup>
          </form>
        )}
        {connection?.ok === true && (
          <Alert>
            <CircleCheckIcon />
            <AlertTitle>Connection works</AlertTitle>
          </Alert>
        )}
        {connection?.ok === false && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>Connection failed</AlertTitle>
            <AlertDescription>{connection.message}</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{error}</AlertTitle>
          </Alert>
        )}
        {loaded && (
          <ModelList
            entries={modelList}
            fetching={fetching}
            fetchResult={fetchResult}
            onFetch={() => void handleFetchLatestModels()}
            onEntriesChange={setModelList}
            onError={(e) => setError(errorMessage(e))}
          />
        )}
      </div>
    </main>
  )
}
