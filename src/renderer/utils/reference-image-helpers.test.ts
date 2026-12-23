import { expect, test } from 'vitest'
import { appendReferenceImages, referenceImageFilename } from './reference-image-helpers'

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
