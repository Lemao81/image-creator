import { rename } from 'node:fs/promises'
import { setTimeout } from 'node:timers/promises'
import { lockedFileErrorCodes, replaceRetryDelaysMs } from '#/constants'

function isLockedFileError(error: unknown): boolean {
  const { code } = error as NodeJS.ErrnoException

  return code !== undefined && lockedFileErrorCodes.includes(code)
}

export async function replaceFile(sourcePath: string, targetPath: string): Promise<void> {
  for (const delayMs of replaceRetryDelaysMs) {
    try {
      await rename(sourcePath, targetPath)

      return
    } catch (error) {
      if (!isLockedFileError(error)) {
        throw error
      }
    }

    await setTimeout(delayMs)
  }

  await rename(sourcePath, targetPath)
}
