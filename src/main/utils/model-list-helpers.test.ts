import { expect, test } from 'vitest'
import { latestModels, missingModelNames } from '#/utils/model-list-helpers'

test('non-image id drops the model', () => {
  const models = [
    { id: 'gpt-5.5' },
    { id: 'gpt-image-2.6-flare' },
    { id: 'text-embedding-3-large' },
    { id: 'chatgpt-image-latest' },
  ]

  expect(latestModels(models)).toEqual([{ id: 'gpt-image-2.6-flare' }])
})

test('date suffix drops the model', () => {
  const models = [{ id: 'gpt-image-2.6-flare-2026-11-18' }, { id: 'gpt-image-2.6-flare' }]

  expect(latestModels(models)).toEqual([{ id: 'gpt-image-2.6-flare' }])
})

test('shutdown date drops the model', () => {
  const models = [
    { id: 'gpt-image-3-flare', shutdownDate: '2027-02-10' },
    { id: 'gpt-image-2.6-flare' },
  ]

  expect(latestModels(models)).toEqual([{ id: 'gpt-image-2.6-flare' }])
})

test.each([
  ['gpt-image-2.6', ['gpt-image-2', 'gpt-image-2.5', 'gpt-image-2.6']],
  ['gpt-image-2.10', ['gpt-image-2.6', 'gpt-image-2.10', 'gpt-image-2.5']],
  ['gpt-image-3', ['gpt-image-3', 'gpt-image-2.10']],
  ['gpt-image-10', ['gpt-image-9.9', 'gpt-image-10']],
])('%s beats lower versions', (latest, ids) => {
  expect(latestModels(ids.map((i) => ({ id: i })))).toEqual([{ id: latest }])
})

test('equal versions keep the listed order', () => {
  const models = [
    { id: 'gpt-image-2.6-sunburst' },
    { id: 'gpt-image-2.5-flare' },
    { id: 'gpt-image-2.6-flare' },
  ]

  expect(latestModels(models)).toEqual([
    { id: 'gpt-image-2.6-sunburst' },
    { id: 'gpt-image-2.6-flare' },
  ])
})

test('missing version drops the model', () => {
  const models = [{ id: 'gpt-image-latest' }, { id: 'gpt-image-2.6-flare' }]

  expect(latestModels(models)).toEqual([{ id: 'gpt-image-2.6-flare' }])
})

test.each([
  ['empty listing', []],
  [
    'fully filtered listing',
    [
      { id: 'gpt-5.5' },
      { id: 'gpt-image-2.6-flare-2026-11-18' },
      { id: 'gpt-image-2', shutdownDate: '2027-02-10' },
    ],
  ],
])('%s yields no Latest models', (_, models) => {
  expect(latestModels(models)).toEqual([])
})

test('repeated id counts as missing once', () => {
  const models = [
    { id: 'gpt-image-3-flare' },
    { id: 'gpt-image-3-sunburst' },
    { id: 'gpt-image-3-flare' },
  ]

  expect(missingModelNames(models, [])).toEqual(['gpt-image-3-flare', 'gpt-image-3-sunburst'])
})
