import { expect, test } from 'vitest'
import {
  errorResponseMessage,
  parseImagesResponse,
  parseModelsResponse,
} from '#/utils/api-response-helpers'

const image = { b64_json: 'aW1hZ2U=' }

const usage = {
  input_tokens_details: { text_tokens: 20, image_tokens: 0 },
  output_tokens: 1056,
}

test('images response yields image and usage', () => {
  const body = JSON.stringify({
    created: 1,
    data: [image],
    usage: { ...usage, total_tokens: 1076 },
  })

  expect(parseImagesResponse(body)).toEqual({ data: [image], usage })
})

test('null image field is accepted', () => {
  const urlImage = { b64_json: null, url: 'https://example.com/image.png' }

  expect(parseImagesResponse(JSON.stringify({ data: [urlImage] })).data).toEqual([urlImage])
})

test.each([
  ['usage', undefined],
  ['usage value', null],
  ['input-token split', { input_tokens: 20, output_tokens: 1056 }],
  ['text token count', { ...usage, input_tokens_details: { image_tokens: 0 } }],
  ['image token count', { ...usage, input_tokens_details: { text_tokens: 20 } }],
  ['output token count', { input_tokens_details: usage.input_tokens_details }],
  ['numeric token count', { ...usage, output_tokens: '1056' }],
])('missing %s keeps the image without usage', (_missing, incompleteUsage) => {
  const response = parseImagesResponse(JSON.stringify({ data: [image], usage: incompleteUsage }))

  expect(response.data).toEqual([image])
  expect(response.usage).toBeUndefined()
})

test('models response yields the models', () => {
  const data = [
    { id: 'gpt-image-2.6-flare', shutdown_date: null },
    { id: 'gpt-image-2.6-preview', shutdown_date: '2027-03-31' },
  ]

  expect(parseModelsResponse(JSON.stringify({ object: 'list', data }))).toEqual({ data })
})

test.each([
  ['web page', '<!doctype html>', 'not JSON'],
  ['missing data', '{}', 'data: expected array, received undefined'],
  ['bare list', '[]', 'expected object, received array'],
])('%s is an unexpected response', (_name, body, problem) => {
  const message = `Image API sent an unexpected response: ${problem}`

  expect(() => parseImagesResponse(body)).toThrow(new Error(message))
  expect(() => parseModelsResponse(body)).toThrow(new Error(message))
})

test('malformed model names its position', () => {
  const body = JSON.stringify({ data: [{ id: 'gpt-image-2.6-flare' }, { id: 5 }] })

  expect(() => parseModelsResponse(body)).toThrow('data.1.id: expected string, received number')
})

test('error response yields its message', () => {
  const body = JSON.stringify({ error: { message: 'Incorrect API key provided', code: null } })

  expect(errorResponseMessage(body)).toBe('Incorrect API key provided')
})

test.each(['', '<!doctype html>', '{}', '{"error":"failed"}', '{"error":{"message":5}}'])(
  'error body %j yields no message',
  (body) => {
    expect(errorResponseMessage(body)).toBeUndefined()
  },
)
