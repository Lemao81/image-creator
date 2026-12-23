import type { Dispatch, JSX, KeyboardEvent, SetStateAction, SubmitEvent } from 'react'
import { CopyPromptButton } from '@/components/CopyPromptButton'
import { GenerationProgress } from '@/components/GenerationProgress'
import { ReferenceImagesField } from '@/components/ReferenceImagesField'
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

type PromptFormProps = {
  prompt: string
  referenceImages: string[]
  startedAt: number | null
  hasOutputSize: boolean
  onPromptChange: (prompt: string) => void
  onReferenceImagesChange: Dispatch<SetStateAction<string[]>>
  onGenerate: (prompt: string) => Promise<void>
  onCancel: () => Promise<void>
}

export function PromptForm({
  prompt,
  referenceImages,
  startedAt,
  hasOutputSize,
  onPromptChange,
  onReferenceImagesChange,
  onGenerate,
  onCancel,
}: PromptFormProps): JSX.Element {
  const canGenerate = prompt.trim() !== '' && startedAt === null && hasOutputSize

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault()
    onGenerate(prompt).catch(console.error)
  }

  function handlePromptKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    if (!event.ctrlKey || event.key !== 'Enter') {
      return
    }

    event.preventDefault()
    if (canGenerate) {
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="prompt">Prompt</FieldLabel>
            <CopyPromptButton prompt={prompt} />
          </div>
          <Textarea
            id="prompt"
            value={prompt}
            placeholder="A watercolour fox in a snowy forest"
            onChange={(e) => onPromptChange(e.target.value)}
            onKeyDown={handlePromptKeyDown}
          />
        </Field>
        <ReferenceImagesField
          referenceImages={referenceImages}
          onReferenceImagesChange={onReferenceImagesChange}
        />
        <Field orientation="horizontal">
          <Button type="submit" disabled={!canGenerate}>
            Generate
          </Button>
          {startedAt !== null && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => onCancel().catch(console.error)}
              >
                Cancel
              </Button>
              <GenerationProgress startedAt={startedAt} />
            </>
          )}
        </Field>
      </FieldGroup>
    </form>
  )
}
