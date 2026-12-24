import { icoStandardSizes } from '#/constants'

const headerLength = 6
const entryLength = 16

type IcoImage = {
  size: number
  png: Buffer
}

export function icoSizes(outputSize: number): number[] {
  return [...icoStandardSizes.filter((size) => size < outputSize), outputSize]
}

export function icoFile(images: IcoImage[]): Buffer {
  const directory = Buffer.alloc(headerLength + entryLength * images.length)
  directory.writeUInt16LE(1, 2)
  directory.writeUInt16LE(images.length, 4)

  let offset = directory.length
  for (const [index, { size, png }] of images.entries()) {
    const entry = headerLength + entryLength * index
    directory.writeUInt8(size % 256, entry)
    directory.writeUInt8(size % 256, entry + 1)
    directory.writeUInt16LE(1, entry + 4)
    directory.writeUInt16LE(32, entry + 6)
    directory.writeUInt32LE(png.length, entry + 8)
    directory.writeUInt32LE(offset, entry + 12)
    offset += png.length
  }

  return Buffer.concat([directory, ...images.map((image) => image.png)])
}
