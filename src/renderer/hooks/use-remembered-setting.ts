import { useEffect, useState } from 'react'
import type { RememberedSettingState } from '@/types'

export function useRememberedSetting<T>(
  load: () => Promise<T | null>,
  store: (value: T) => Promise<void>,
  fallback: T,
): RememberedSettingState<T> {
  const [value, setValue] = useState<T | null>(null)

  useEffect(() => {
    async function restoreSetting(): Promise<void> {
      const stored = await load()
      setValue(stored ?? fallback)
    }

    restoreSetting().catch(console.error)
  }, [load, fallback])

  function change(next: T): void {
    setValue(next)
    store(next).catch(console.error)
  }

  return { value, change }
}
