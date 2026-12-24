import { type JSX, useEffect } from 'react'
import { CandidateViewer } from '@/components/CandidateViewer'
import { CheckboxField } from '@/components/CheckboxField'
import { MainHeader } from '@/components/MainHeader'
import { MessageAlert } from '@/components/MessageAlert'
import { NoCandidate } from '@/components/NoCandidate'
import { OutputSizeFields } from '@/components/OutputSizeFields'
import { PromptForm } from '@/components/PromptForm'
import { SelectField } from '@/components/SelectField'
import { FieldGroup } from '@/components/ui/field'
import { useOutputSize } from '@/hooks/use-output-size'
import { useRememberedSetting } from '@/hooks/use-remembered-setting'
import type { SessionState } from '@/types'
import { showOffset } from '@/utils/candidate-history-helpers'
import { icoSizeInput } from '@/utils/helpers'
import {
  defaultGenerationQuality,
  defaultOutputFormat,
  generationQualityLabels,
  outputFormatLabels,
} from '~/constants'
import type { Candidate, OutputFormat } from '~/types'

type MainViewProps = {
  session: SessionState
  onOpenSettings: () => void
}

function isTextField(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select'))
  )
}

export function MainView({ session, onOpenSettings }: MainViewProps): JSX.Element {
  const {
    prompt,
    setPrompt,
    referenceImageSelection,
    setReferenceImageSelection,
    candidateHistory,
    setCandidateHistory,
    generation,
  } = session

  const outputFormat = useRememberedSetting('outputFormat', defaultOutputFormat)
  const outputSize = useOutputSize(outputFormat.value)
  const generationQuality = useRememberedSetting('generationQuality', defaultGenerationQuality)
  const transparentBackground = useRememberedSetting('transparentBackground', false)
  const lossless = useRememberedSetting('lossless', false)
  const candidate = candidateHistory.candidates.at(candidateHistory.shown)

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent): void {
      if (isTextField(event.target)) {
        return
      }

      if (event.key === 'ArrowLeft') {
        setCandidateHistory((current) => showOffset(current, -1))
      } else if (event.key === 'ArrowRight') {
        setCandidateHistory((current) => showOffset(current, 1))
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  async function handleGenerate(generationPrompt: string): Promise<void> {
    if (outputSize.size) {
      await generation.generate({
        prompt: generationPrompt,
        referenceImages: referenceImageSelection.referenceImages,
        outputSize: outputSize.size,
        generationQuality: generationQuality.value ?? defaultGenerationQuality,
        transparentBackground: transparentBackground.value ?? false,
      })
    }
  }

  function handleFormatChange(format: OutputFormat): void {
    outputFormat.change(format)
    if (format === 'ico' && outputSize.input) {
      outputSize.change(icoSizeInput(outputSize.input))
    }
  }

  async function handleAccept(accepted: Candidate): Promise<void> {
    if (outputSize.size && outputFormat.value) {
      await window.bridge.accept({
        candidate: accepted,
        outputSize: outputSize.size,
        outputFormat: outputFormat.value,
        lossless: lossless.value ?? false,
      })
    }
  }

  return (
    <main className="flex flex-col">
      <MainHeader onOpenSettings={onOpenSettings} />
      <div className="flex flex-col gap-6 px-6 py-4">
        <PromptForm
          prompt={prompt}
          referenceImageSelection={referenceImageSelection}
          startedAt={generation.startedAt}
          hasOutputSize={outputSize.size !== null}
          onPromptChange={setPrompt}
          onReferenceImageSelectionChange={setReferenceImageSelection}
          onGenerate={handleGenerate}
          onCancel={generation.cancel}
        />
        <FieldGroup className="flex-row flex-wrap items-start">
          {outputSize.input && (
            <OutputSizeFields
              size={outputSize.input}
              format={outputFormat.value}
              onSizeChange={outputSize.change}
            />
          )}
          {outputFormat.value && (
            <SelectField
              id="output-format"
              label="Output format"
              optionLabels={outputFormatLabels}
              value={outputFormat.value}
              onValueChange={handleFormatChange}
            />
          )}
          {lossless.value !== null && (
            <CheckboxField
              id="lossless"
              label="Lossless"
              checked={lossless.value}
              disabled={outputFormat.value !== 'webp'}
              onCheckedChange={lossless.change}
            />
          )}
          {generationQuality.value && (
            <SelectField
              id="generation-quality"
              label="Quality"
              optionLabels={generationQualityLabels}
              value={generationQuality.value}
              onValueChange={generationQuality.change}
            />
          )}
          {transparentBackground.value !== null && (
            <CheckboxField
              id="transparent-background"
              label="Transparent background"
              checked={transparentBackground.value}
              onCheckedChange={transparentBackground.change}
            />
          )}
        </FieldGroup>
        {generation.error && (
          <MessageAlert kind="error" title="Generation failed">
            {generation.error}
          </MessageAlert>
        )}
        {candidate ? (
          <CandidateViewer
            candidate={candidate}
            shown={candidateHistory.shown}
            count={candidateHistory.candidates.length}
            outputSize={outputSize.size}
            outputFormat={outputFormat.value}
            onShow={(offset) => setCandidateHistory((current) => showOffset(current, offset))}
            onUsePrompt={setPrompt}
            onAccept={handleAccept}
          />
        ) : (
          <NoCandidate />
        )}
      </div>
    </main>
  )
}
