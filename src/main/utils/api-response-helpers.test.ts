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

test('images response yields image and usage', async () => {
  const body = JSON.stringify({
    created: 1,
    data: [image],
    usage: { ...usage, total_tokens: 1076 },
  })

  expect(await parseImagesResponse(new Response(body))).toEqual({ data: [image], usage })
})

test('null image field keeps the image', async () => {
  const urlImage = { b64_json: null, url: 'https://example.com/image.png' }
  const response = await parseImagesResponse(new Response(JSON.stringify({ data: [urlImage] })))

  expect(response.data).toEqual([urlImage])
})

test.each([
  ['usage', undefined],
  ['usage value', null],
  ['input-token split', { input_tokens: 20, output_tokens: 1056 }],
  ['text token count', { ...usage, input_tokens_details: { image_tokens: 0 } }],
  ['image token count', { ...usage, input_tokens_details: { text_tokens: 20 } }],
  ['output token count', { input_tokens_details: usage.input_tokens_details }],
  ['numeric token count', { ...usage, output_tokens: '1056' }],
])('missing %s keeps the image without usage', async (_missing, incompleteUsage) => {
  const body = JSON.stringify({ data: [image], usage: incompleteUsage })
  const response = await parseImagesResponse(new Response(body))

  expect(response.data).toEqual([image])
  expect(response.usage).toBeUndefined()
})

test('models response yields the models', async () => {
  const data = [
    { id: 'gpt-image-2.6-flare', shutdown_date: null },
    { id: 'gpt-image-2.6-preview', shutdown_date: '2027-03-31' },
  ]

  const body = JSON.stringify({ object: 'list', data })

  expect(await parseModelsResponse(new Response(body))).toEqual({ data })
})

test.each([
  ['web page', '<!doctype html>', 'not JSON'],
  ['missing data', '{}', 'data: expected array, received undefined'],
  ['bare list', '[]', 'expected object, received array'],
])('%s throws an unexpected-response error', async (_name, body, problem) => {
  const message = `Image API sent an unexpected response: ${problem}`

  await expect(parseImagesResponse(new Response(body))).rejects.toThrow(new Error(message))
  await expect(parseModelsResponse(new Response(body))).rejects.toThrow(new Error(message))
})

test('malformed model names its position', async () => {
  const body = JSON.stringify({ data: [{ id: 'gpt-image-2.6-flare' }, { id: 5 }] })

  await expect(parseModelsResponse(new Response(body))).rejects.toThrow(
    'data.1.id: expected string, received number',
  )
})

test('error response yields its message', async () => {
  const body = JSON.stringify({ error: { message: 'Incorrect API key provided', code: null } })

  expect(await errorResponseMessage(new Response(body))).toBe('Incorrect API key provided')
})

test.each(['', '<!doctype html>', '{}', '{"error":"failed"}', '{"error":{"message":5}}'])(
  'error body %j yields no message',
  async (body) => {
    expect(await errorResponseMessage(new Response(body))).toBeUndefined()
  },
)
