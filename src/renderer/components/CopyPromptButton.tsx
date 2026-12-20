import { CheckIcon, CopyIcon } from 'lucide-react'
import { type JSX, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

type CopyPromptButtonProps = {
  prompt: string
}

const copiedDurationMs = 2000

export function CopyPromptButton({ prompt }: CopyPromptButtonProps): JSX.Element {
  const [copiedAt, setCopiedAt] = useState<number | null>(null)
  const copied = copiedAt !== null

  useEffect(() => {
    if (copiedAt === null) {
      return
    }

    const timeout = setTimeout(() => setCopiedAt(null), copiedDurationMs)

    return () => clearTimeout(timeout)
  }, [copiedAt])

  async function handleCopy(): Promise<void> {
    await navigator.clipboard.writeText(prompt)
    setCopiedAt(Date.now())
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size={copied ? 'xs' : 'icon-xs'}
      aria-label={copied ? undefined : 'Copy Prompt'}
      disabled={prompt === ''}
      onClick={() => handleCopy().catch(console.error)}
    >
      {copied ? (
        <>
          <CheckIcon data-icon="inline-start" />
          Copied
        </>
      ) : (
        <CopyIcon />
      )}
    </Button>
  )
}
