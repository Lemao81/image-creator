import { useState } from 'react'
import type { CandidateHistory, SessionState } from '@/types'
import { useGeneration } from './use-generation'

export function useSession(): SessionState {
  const [prompt, setPrompt] = useState('')
  const [referenceImages, setReferenceImages] = useState<string[]>([])
  const [candidateHistory, setCandidateHistory] = useState<CandidateHistory>({
    candidates: [],
    shown: 0,
  })

  const generation = useGeneration(setCandidateHistory)

  return {
    prompt,
    setPrompt,
    referenceImages,
    setReferenceImages,
    candidateHistory,
    setCandidateHistory,
    generation,
  }
}
