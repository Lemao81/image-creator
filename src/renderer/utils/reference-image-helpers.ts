export function appendReferenceImages(attached: string[], picked: string[]): string[] {
  return [...new Set([...attached, ...picked])]
}

export function referenceImageFilename(filePath: string): string {
  return filePath.slice(Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\')) + 1)
}
