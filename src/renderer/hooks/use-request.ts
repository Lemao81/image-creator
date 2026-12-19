import { useState } from 'react'
import type { RequestState } from '@/types'
import { errorMessage } from '@/utils/helpers'

export function useRequest<Result>(
  request: () => Promise<Result>,
  onErrorChange: (error: string | null) => void,
): RequestState<Result> {
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<Result | null>(null)

  function clear(): void {
    setResult(null)
  }

  async function send(): Promise<void> {
    onErrorChange(null)
    clear()
    setPending(true)
    try {
      const received = await request()
      setResult(received)
    } catch (e) {
      onErrorChange(errorMessage(e))
    } finally {
      setPending(false)
    }
  }

  return {
    pending,
    result,
    send,
    clear,
  }
}
