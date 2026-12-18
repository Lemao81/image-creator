import { rename } from 'node:fs/promises'
import { beforeEach, expect, test, vi } from 'vitest'
import { replaceRetryDelaysMs } from '#/constants'
import { replaceFile } from '#/utils/file-helpers'

vi.mock('node:fs/promises', () => ({ rename: vi.fn() }))
vi.mock('node:timers/promises', () => ({ setTimeout: vi.fn() }))

function fileError(code: string): Error {
  return Object.assign(new Error(code), { code })
}

beforeEach(() => {
  vi.mocked(rename).mockReset()
})

test.each(['EPERM', 'EACCES', 'EBUSY'])('replace retries after %s', async (code) => {
  vi.mocked(rename).mockRejectedValueOnce(fileError(code)).mockResolvedValueOnce()

  await replaceFile('settings.json.tmp', 'settings.json')

  expect(rename).toHaveBeenCalledTimes(2)
  expect(rename).toHaveBeenLastCalledWith('settings.json.tmp', 'settings.json')
})

test('replace gives up on a locked file', async () => {
  vi.mocked(rename).mockRejectedValue(fileError('EPERM'))

  await expect(replaceFile('settings.json.tmp', 'settings.json')).rejects.toThrow('EPERM')

  expect(rename).toHaveBeenCalledTimes(replaceRetryDelaysMs.length + 1)
})

test('replace throws other errors without a retry', async () => {
  vi.mocked(rename).mockRejectedValue(fileError('ENOENT'))

  await expect(replaceFile('settings.json.tmp', 'settings.json')).rejects.toThrow('ENOENT')

  expect(rename).toHaveBeenCalledTimes(1)
})
