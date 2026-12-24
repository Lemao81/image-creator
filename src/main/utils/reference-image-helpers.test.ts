import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { withFileSizes } from './reference-image-helpers'

let folder: string

beforeEach(async () => {
  folder = await mkdtemp(path.join(os.tmpdir(), 'reference-images-'))
})

afterEach(async () => {
  await rm(folder, { recursive: true })
})

test('picked files get their sizes in order', async () => {
  const foxPath = path.join(folder, 'fox.png')
  const catPath = path.join(folder, 'cat.png')
  await writeFile(foxPath, 'fox')
  await writeFile(catPath, '')

  expect(await withFileSizes([foxPath, catPath])).toEqual([
    { filePath: foxPath, size: 3 },
    { filePath: catPath, size: 0 },
  ])
})

test('unreadable file keeps its place without a size', async () => {
  const missingPath = path.join(folder, 'missing.png')
  const foxPath = path.join(folder, 'fox.png')
  await writeFile(foxPath, 'fox')

  expect(await withFileSizes([missingPath, foxPath])).toEqual([
    { filePath: missingPath, size: null },
    { filePath: foxPath, size: 3 },
  ])
})
