import type { Display, Rectangle } from 'electron'
import { startingWindowSize, ultrawideMinAspectRatio } from '#/constants'

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}

export function fitWindowBounds(bounds: Rectangle, workArea: Rectangle): Rectangle {
  const width = Math.min(bounds.width, workArea.width)
  const height = Math.min(bounds.height, workArea.height)

  return {
    x: clamp(bounds.x, workArea.x, workArea.x + workArea.width - width),
    y: clamp(bounds.y, workArea.y, workArea.y + workArea.height - height),
    width,
    height,
  }
}

export function startingWindowBounds({
  size,
  workArea,
}: Pick<Display, 'size' | 'workArea'>): Rectangle {
  const { width, height } = startingWindowSize
  const ultrawide = size.width / size.height >= ultrawideMinAspectRatio
  const centerX = workArea.x + workArea.width / (ultrawide ? 3 : 2)
  const centerY = workArea.y + workArea.height / 2
  const bounds = {
    x: Math.round(centerX - width / 2),
    y: Math.round(centerY - height / 2),
    width,
    height,
  }

  return fitWindowBounds(bounds, workArea)
}
