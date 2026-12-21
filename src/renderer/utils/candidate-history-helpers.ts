import type { CandidateHistory } from '@/types'
import type { Candidate } from '~/types'

export function appendCandidate(
  candidateHistory: CandidateHistory,
  candidate: Candidate,
): CandidateHistory {
  return {
    candidates: [...candidateHistory.candidates, candidate],
    shown: candidateHistory.candidates.length,
  }
}

export function showOffset(candidateHistory: CandidateHistory, offset: number): CandidateHistory {
  const shown = Math.max(
    Math.min(candidateHistory.shown + offset, candidateHistory.candidates.length - 1),
    0,
  )

  return { ...candidateHistory, shown }
}
