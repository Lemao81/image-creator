import type { Dispatch, SetStateAction } from 'react'
import type {
  Candidate,
  GenerationQuality,
  GenerationRequest,
  OutputFormat,
  OutputSize,
} from '~/types'

export type CandidateHistory = {
  candidates: Candidate[]
  shown: number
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

export type OutputFormatState = {
  format: OutputFormat | null
  change: (format: OutputFormat) => void
}

export type GenerationQualityState = {
  quality: GenerationQuality | null
  change: (quality: GenerationQuality) => void
}

export type TransparentBackgroundState = {
  enabled: boolean | null
  change: (enabled: boolean) => void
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
