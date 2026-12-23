import { expect, test } from 'vitest'
import type { PickedReferenceImage } from '~/types'
import {
  appendReferenceImages,
  attachReferenceImages,
  referenceImageFilename,
} from './reference-image-helpers'

function smallFiles(...filePaths: string[]): PickedReferenceImage[] {
  return filePaths.map((p) => ({ filePath: p, size: 1 }))
}

function numberedPaths(count: number): string[] {
  return Array.from({ length: count }, (_, index) => `/${index + 1}.png`)
}

for (const [name, attached, picked, expected] of [
  ['first pick keeps its order', [], ['/b.png', '/a.png'], ['/b.png', '/a.png']],
  ['later pick goes to the end', ['/b.png'], ['/c.png', '/a.png'], ['/b.png', '/c.png', '/a.png']],
  [
    'attached file keeps its place',
    ['/a.png', '/b.png'],
    ['/c.png', '/a.png'],
    ['/a.png', '/b.png', '/c.png'],
  ],
  [
    'file repeated in one pick is added once',
    [],
    ['/a.png', '/b.png', '/a.png'],
    ['/a.png', '/b.png'],
  ],
  [
    'same filename in another folder is added',
    ['/one/a.png'],
    ['/two/a.png'],
    ['/one/a.png', '/two/a.png'],
  ],
  ['empty pick changes nothing', ['/a.png'], [], ['/a.png']],
] as [string, string[], string[], string[]][]) {
  test(name, () => {
    expect(appendReferenceImages(attached, picked)).toEqual(expected)
  })
}

test('windows path yields the filename', () => {
  expect(referenceImageFilename('C:\\Pictures\\my fox.png')).toBe('my fox.png')
})

test('posix path yields the filename', () => {
  expect(referenceImageFilename('/home/me/my fox.png')).toBe('my fox.png')
})

test('fitting files are attached in the order picked', () => {
  expect(attachReferenceImages(['/b.png'], smallFiles('/c.png', '/a.png'))).toEqual({
    referenceImages: ['/b.png', '/c.png', '/a.png'],
    leftOut: [],
  })
})

test('attached file is skipped without a hint', () => {
  expect(attachReferenceImages(['/a.png', '/b.png'], smallFiles('/c.png', '/a.png'))).toEqual({
    referenceImages: ['/a.png', '/b.png', '/c.png'],
    leftOut: [],
  })
})

test('file repeated in one pick is attached once', () => {
  expect(attachReferenceImages([], smallFiles('/a.png', '/b.png', '/a.png'))).toEqual({
    referenceImages: ['/a.png', '/b.png'],
    leftOut: [],
  })
})

test.each(['png', 'PNG', 'jpg', 'JPG', 'jpeg', 'JPEG', 'webp', 'WEBP'])(
  '%s file is attached',
  (extension) => {
    const filePath = `/fox.${extension}`

    expect(attachReferenceImages([], smallFiles(filePath))).toEqual({
      referenceImages: [filePath],
      leftOut: [],
    })
  },
)

test.each([
  '/fox.gif',
  '/fox.png.txt',
  '/png',
  '/.png',
  '/fox.png/drawing',
  'C:\\fox.png\\drawing',
])('%s is left out as an unsupported type', (filePath) => {
  expect(attachReferenceImages([], smallFiles(filePath))).toEqual({
    referenceImages: [],
    leftOut: [{ filePath, reason: 'unsupported-type' }],
  })
})

test('file just below 50 MB is attached', () => {
  expect(attachReferenceImages([], [{ filePath: '/fox.png', size: 49_999_999 }])).toEqual({
    referenceImages: ['/fox.png'],
    leftOut: [],
  })
})

test('file of exactly 50 MB is left out as too large', () => {
  expect(attachReferenceImages([], [{ filePath: '/fox.png', size: 50_000_000 }])).toEqual({
    referenceImages: [],
    leftOut: [{ filePath: '/fox.png', reason: 'too-large' }],
  })
})

test('16th file is attached', () => {
  expect(attachReferenceImages(numberedPaths(15), smallFiles('/fox.png'))).toEqual({
    referenceImages: [...numberedPaths(15), '/fox.png'],
    leftOut: [],
  })
})

test('files beyond the 16th are left out', () => {
  expect(
    attachReferenceImages(numberedPaths(15), smallFiles('/fox.png', '/owl.png', '/cat.png')),
  ).toEqual({
    referenceImages: [...numberedPaths(15), '/fox.png'],
    leftOut: [
      { filePath: '/owl.png', reason: 'limit-reached' },
      { filePath: '/cat.png', reason: 'limit-reached' },
    ],
  })
})

test('attached file picked at the limit is skipped without a hint', () => {
  expect(attachReferenceImages(numberedPaths(16), smallFiles('/16.png'))).toEqual({
    referenceImages: numberedPaths(16),
    leftOut: [],
  })
})

test('duplicates do not count towards the limit', () => {
  expect(
    attachReferenceImages(
      numberedPaths(14),
      smallFiles('/1.png', '/fox.png', '/fox.png', '/owl.png'),
    ),
  ).toEqual({
    referenceImages: [...numberedPaths(14), '/fox.png', '/owl.png'],
    leftOut: [],
  })
})

test('left-out files do not count towards the limit', () => {
  expect(attachReferenceImages(numberedPaths(15), smallFiles('/fox.gif', '/owl.png'))).toEqual({
    referenceImages: [...numberedPaths(15), '/owl.png'],
    leftOut: [{ filePath: '/fox.gif', reason: 'unsupported-type' }],
  })
})

test('one pick leaves out files for several reasons', () => {
  expect(
    attachReferenceImages(numberedPaths(14), [
      { filePath: '/fox.gif', size: 50_000_000 },
      { filePath: '/fox.png', size: 1 },
      { filePath: '/owl.png', size: 50_000_000 },
      { filePath: '/owl.webp', size: 1 },
      { filePath: '/cat.png', size: 1 },
      { filePath: '/cat.gif', size: 1 },
      { filePath: '/dog.png', size: 50_000_000 },
    ]),
  ).toEqual({
    referenceImages: [...numberedPaths(14), '/fox.png', '/owl.webp'],
    leftOut: [
      { filePath: '/fox.gif', reason: 'unsupported-type' },
      { filePath: '/owl.png', reason: 'too-large' },
      { filePath: '/cat.png', reason: 'limit-reached' },
      { filePath: '/cat.gif', reason: 'unsupported-type' },
      { filePath: '/dog.png', reason: 'too-large' },
    ],
  })
})
