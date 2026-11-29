import { readFile } from 'node:fs/promises'
import sharp from 'sharp'

export type ImageInfo = {
  format: string | undefined
  width: number | undefined
  height: number | undefined
}

export function imagePixels(filePath: string): Promise<Buffer | null> {
  return readFile(filePath)
    .then((f) => sharp(f).raw().toBuffer())
    .catch(() => null)
}

async function bufferInfo(image: Buffer): Promise<ImageInfo | null> {
  const metadata = await sharp(image)
    .metadata()
    .catch(() => null)

  return metadata && { format: metadata.format, width: metadata.width, height: metadata.height }
}

export function imageInfo(filePath: string): Promise<ImageInfo | null> {
  return readFile(filePath)
    .then(bufferInfo)
    .catch(() => null)
}

export async function pixelAt(filePath: string, x: number, y: number): Promise<number[]> {
  const pixel = await sharp(await readFile(filePath))
    .extract({ left: x, top: y, width: 1, height: 1 })
    .removeAlpha()
    .raw()
    .toBuffer()

  return [...pixel]
}
