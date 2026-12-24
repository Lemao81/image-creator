import type { Dispatch, SetStateAction } from 'react'
import type { Candidate, GenerationRequest, OutputSize } from '~/types'

export type CandidateHistory = {
  candidates: Candidate[]
  shown: number
}

export type LeftOutReason = 'unsupported-type' | 'too-large' | 'limit-reached'

export type LeftOutReferenceImage = {
  filePath: string
  reason: LeftOutReason
}

export type ReferenceImageSelection = {
  referenceImages: string[]
  leftOut: LeftOutReferenceImage[]
}

export type GenerationState = {
  startedAt: number | null
  error: string | null
  generate: (request: GenerationRequest) => Promise<void>
  cancel: () => Promise<void>
}

export type SessionState = {
  prompt: string
  setPrompt: Dispatch<SetStateAction<string>>
  referenceImageSelection: ReferenceImageSelection
  setReferenceImageSelection: Dispatch<SetStateAction<ReferenceImageSelection>>
  candidateHistory: CandidateHistory
  setCandidateHistory: Dispatch<SetStateAction<CandidateHistory>>
  generation: GenerationState
}

export type OutputSizeInput = {
  width: string
  height: string
}

export type OutputSizeState = {
  input: OutputSizeInput | null
  size: OutputSize | null
  change: (input: OutputSizeInput) => void
}

export type RememberedSettingState<T> = {
  value: T | null
  change: (value: T) => void
}

export type RequestState<Result> = {
  pending: boolean
  result: Result | null
  send: () => Promise<void>
  clear: () => void
}

export type CandidateImage = {
  url: string
  width: number
  height: number
  transparent: boolean
}
