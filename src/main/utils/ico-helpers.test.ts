import { expect, test } from 'vitest'
import { icoFile, icoSizes } from '#/utils/ico-helpers'

function fakePng(size: number): Buffer {
  return Buffer.alloc(size, size % 256)
}

test.each([
  [8, [8]],
  [16, [16]],
  [48, [16, 32, 48]],
  [100, [16, 32, 48, 100]],
  [256, [16, 32, 48, 256]],
])('ico at %i contains sizes %j', (outputSize, sizes) => {
  expect(icoSizes(outputSize)).toEqual(sizes)
})

test('build ico writes the header', () => {
  const file = icoFile([16, 32].map((size) => ({ size, png: fakePng(size) })))

  expect(file.readUInt16LE(0)).toBe(0)
  expect(file.readUInt16LE(2)).toBe(1)
  expect(file.readUInt16LE(4)).toBe(2)
})

test('build ico writes the directory entries', () => {
  const sizes = [16, 48, 100, 256]
  const file = icoFile(sizes.map((size) => ({ size, png: fakePng(size) })))

  let offset = 6 + 16 * sizes.length
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + 16 * index
    const png = fakePng(size)

    expect(file.readUInt8(entry)).toBe(size % 256)
    expect(file.readUInt8(entry + 1)).toBe(size % 256)
    expect(file.readUInt16LE(entry + 4)).toBe(1)
    expect(file.readUInt16LE(entry + 6)).toBe(32)
    expect(file.readUInt32LE(entry + 8)).toBe(png.length)
    expect(file.readUInt32LE(entry + 12)).toBe(offset)
    expect(file.subarray(offset, offset + png.length)).toEqual(png)
    offset += png.length
  }

  expect(file.length).toBe(offset)
})
