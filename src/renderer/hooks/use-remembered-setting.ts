import { useEffect, useState } from 'react'
import type { RememberedSettingState } from '@/types'
import type { RememberedSettingKey, RememberedSettings } from '~/types'

export function useRememberedSetting<Key extends RememberedSettingKey>(
  key: Key,
  fallback: RememberedSettings[Key],
): RememberedSettingState<RememberedSettings[Key]> {
  const [value, setValue] = useState<RememberedSettings[Key] | null>(null)

  useEffect(() => {
    async function restoreSetting(): Promise<void> {
      const stored = await window.bridge.loadRememberedSetting(key)
      setValue(stored ?? fallback)
    }

    restoreSetting().catch(console.error)
  }, [key, fallback])

  function change(next: RememberedSettings[Key]): void {
    setValue(next)
    window.bridge.storeRememberedSetting(key, next).catch(console.error)
  }

  return { value, change }
}
