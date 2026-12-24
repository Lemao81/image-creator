import { useState } from 'react'
import { emptyReferenceImageSelection } from '@/constants'
import type { CandidateHistory, SessionState } from '@/types'
import { useGeneration } from './use-generation'

export function useSession(): SessionState {
  const [prompt, setPrompt] = useState('')
  const [referenceImageSelection, setReferenceImageSelection] = useState(
    emptyReferenceImageSelection,
  )

  const [candidateHistory, setCandidateHistory] = useState<CandidateHistory>({
    candidates: [],
    shown: 0,
  })

  const generation = useGeneration(setCandidateHistory)

  return {
    prompt,
    setPrompt,
    referenceImageSelection,
    setReferenceImageSelection,
    candidateHistory,
    setCandidateHistory,
    generation,
  }
}
