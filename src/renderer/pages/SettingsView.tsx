import { ArrowLeftIcon } from 'lucide-react'
import { type JSX, type SubmitEvent, useEffect, useState } from 'react'
import { MessageAlert } from '@/components/MessageAlert'
import { ModelField } from '@/components/ModelField'
import { ModelList } from '@/components/ModelList'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useRequest } from '@/hooks/use-request'
import { errorMessage } from '@/utils/helpers'
import type { ModelListEntry, ModelListFetchResult, ProviderSettingsUpdate } from '~/types'

type SettingsViewProps = {
  onBack: () => void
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
  const update: ProviderSettingsUpdate = {
    baseUrl,
    apiKey,
    model,
  }

  const connectionTest = useRequest(() => window.bridge.testConnection(update), setError)
  const modelListFetch = useRequest(fetchLatestModels, setError)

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
      } catch (error) {
        setError(errorMessage(error))
      }
    }

    void load()
  }, [])

  function edit(setValue: (value: string) => void, value: string): void {
    setValue(value)
    setSaved(false)
    connectionTest.clear()
    modelListFetch.clear()
  }

  async function fetchLatestModels(): Promise<ModelListFetchResult> {
    const result = await window.bridge.fetchLatestModels(update)
    if (result.ok) {
      setModelList(result.modelList)
    }

    return result
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError(null)
    try {
      const settings = await window.bridge.saveProviderSettings(update)
      setHasApiKey(settings.hasApiKey)
      setApiKey('')
      setSaved(true)
    } catch (error) {
      setError(errorMessage(error))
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
          <form onSubmit={(event) => void handleSubmit(event)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="base-url">Base URL</FieldLabel>
                <Input
                  id="base-url"
                  type="url"
                  value={baseUrl}
                  placeholder="https://api.openai.com/v1"
                  onChange={(event) => edit(setBaseUrl, event.target.value)}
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
                  onChange={(event) => edit(setApiKey, event.target.value)}
                />
                <FieldDescription>
                  {hasApiKey ? 'An API key is set' : 'No API key set'}
                </FieldDescription>
              </Field>
              <ModelField
                value={model}
                modelList={modelList}
                onValueChange={(value) => edit(setModel, value)}
              />
              <Field orientation="horizontal">
                <Button type="submit">Save</Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={connectionTest.pending}
                  onClick={() => void connectionTest.send()}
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
        {connectionTest.result?.ok === true && (
          <MessageAlert kind="success" title="Connection works" />
        )}
        {connectionTest.result?.ok === false && (
          <MessageAlert kind="error" title="Connection failed">
            {connectionTest.result.message}
          </MessageAlert>
        )}
        {error && <MessageAlert kind="error" title={error} />}
        {loaded && (
          <ModelList
            entries={modelList}
            fetching={modelListFetch.pending}
            fetchResult={modelListFetch.result}
            onFetch={() => void modelListFetch.send()}
            onEntriesChange={setModelList}
            onError={(error) => setError(errorMessage(error))}
          />
        )}
      </div>
    </main>
  )
}
