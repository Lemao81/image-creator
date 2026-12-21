import { useState } from 'react'
import type { CandidateHistory, SessionState } from '@/types'

export function useSession(): SessionState {
  const [prompt, setPrompt] = useState('')
  const [history, setHistory] = useState<CandidateHistory>({ candidates: [], shown: 0 })

  return {
    prompt,
    setPrompt,
    history,
    setHistory,
  }
}
