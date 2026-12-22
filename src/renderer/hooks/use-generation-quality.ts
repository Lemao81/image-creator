import { useEffect, useState } from 'react'
import type { GenerationQualityState } from '@/types'
import { defaultGenerationQuality } from '~/constants'
import type { GenerationQuality } from '~/types'

export function useGenerationQuality(): GenerationQualityState {
  const [quality, setQuality] = useState<GenerationQuality | null>(null)

  useEffect(() => {
    async function restoreGenerationQuality(): Promise<void> {
      const stored = await window.bridge.loadGenerationQuality()
      setQuality(stored ?? defaultGenerationQuality)
    }

    restoreGenerationQuality().catch(console.error)
  }, [])

  function change(next: GenerationQuality): void {
    setQuality(next)
    window.bridge.storeGenerationQuality(next).catch(console.error)
  }

  return { quality, change }
}
