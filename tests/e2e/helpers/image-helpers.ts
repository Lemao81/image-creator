import { readFile } from 'node:fs/promises'
import sharp, { type Sharp } from 'sharp'

export type ImageInfo = {
  format: string | undefined
  width: number | undefined
  height: number | undefined
}

type IcoEntry = Partial<ImageInfo> & { size: number }

async function bufferInfo(image: Buffer): Promise<ImageInfo | null> {
  const metadata = await sharp(image)
    .metadata()
    .catch(() => null)

  return (
    metadata && {
      format: metadata.format,
      width: metadata.width,
      height: metadata.height,
    }
  )
}

async function icoFileEntries(file: Buffer): Promise<IcoEntry[]> {
  if (file.readUInt32LE(0) !== 0x10000) {
    throw new Error('Not an ICO file')
  }

  return Promise.all(
    Array.from({ length: file.readUInt16LE(4) }, async (_, index) => {
      const entry = 6 + 16 * index
      const offset = file.readUInt32LE(entry + 12)
      const info = await bufferInfo(file.subarray(offset, offset + file.readUInt32LE(entry + 8)))

      return { size: file.readUInt8(entry) || 256, ...info }
    }),
  )
}

export function fileBytes(filePath: string): Promise<Buffer | null> {
  return readFile(filePath).catch(() => null)
}

export async function encodedImage(
  filePath: string,
  encode: (image: Sharp) => Sharp,
): Promise<Buffer> {
  const file = await readFile(filePath)

  return encode(sharp(file)).toBuffer()
}

export function imagePixels(filePath: string): Promise<Buffer | null> {
  return readFile(filePath)
    .then((file) => sharp(file).raw().toBuffer())
    .catch(() => null)
}

export function imageInfo(filePath: string): Promise<ImageInfo | null> {
  return readFile(filePath)
    .then(bufferInfo)
    .catch(() => null)
}

export async function pixelAt(filePath: string, x: number, y: number): Promise<number[]> {
  const file = await readFile(filePath)
  const pixel = await sharp(file)
    .extract({
      left: x,
      top: y,
      width: 1,
      height: 1,
    })
    .removeAlpha()
    .raw()
    .toBuffer()

  return [...pixel]
}

export function icoEntries(filePath: string): Promise<IcoEntry[] | null> {
  return readFile(filePath)
    .then(icoFileEntries)
    .catch(() => null)
}
