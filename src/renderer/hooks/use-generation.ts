import { type Dispatch, type SetStateAction, useRef, useState } from 'react'
import type { CandidateHistory, GenerationState } from '@/types'
import type { OutputSize } from '~/types'

export function useGeneration(
  setCandidateHistory: Dispatch<SetStateAction<CandidateHistory>>,
): GenerationState {
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const runningStartTime = useRef<number | null>(null)

  async function generate(
    prompt: string,
    outputSize: OutputSize,
    transparentBackground: boolean,
  ): Promise<void> {
    const startTime = Date.now()
    runningStartTime.current = startTime
    setStartedAt(startTime)
    setError(null)

    try {
      const result = await window.bridge.generate(prompt, outputSize, transparentBackground)

      if (runningStartTime.current !== startTime) {
        return
      }

      if (result.ok) {
        const { candidate } = result
        setCandidateHistory((current) => ({
          candidates: [...current.candidates, candidate],
          shown: current.candidates.length,
        }))
      } else {
        setError(result.message)
      }
    } finally {
      if (runningStartTime.current === startTime) {
        runningStartTime.current = null
        setStartedAt(null)
      }
    }
  }

  async function cancel(): Promise<void> {
    runningStartTime.current = null
    setStartedAt(null)
    await window.bridge.cancelGeneration()
  }

  return {
    startedAt,
    error,
    generate,
    cancel,
  }
}
