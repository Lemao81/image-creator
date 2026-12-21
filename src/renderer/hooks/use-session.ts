import { useState } from 'react'
import type { CandidateHistory, SessionState } from '@/types'
import { useGeneration } from './use-generation'

export function useSession(): SessionState {
  const [prompt, setPrompt] = useState('')
  const [history, setHistory] = useState<CandidateHistory>({ candidates: [], shown: 0 })
  const generation = useGeneration(setHistory)

  return {
    prompt,
    setPrompt,
    history,
    setHistory,
    generation,
  }
}
