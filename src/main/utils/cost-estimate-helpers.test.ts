import { expect, test } from 'vitest'
import { estimateCost, tokenUsage } from '#/utils/cost-estimate-helpers'

test.each(['gpt-image-2.6-sunburst', 'gpt-image-2.6-flare'])(
  '%s usage adds up to the Cost estimate',
  (model) => {
    const usage = {
      textInput: 1200,
      imageInput: 500,
      imageOutput: 4000,
    }

    expect(estimateCost(model, usage)).toEqual({
      ok: true,
      estimate: {
        total: expect.closeTo(0.13, 10),
        breakdown: {
          textInput: {
            tokens: 1200,
            pricePerMillion: 5,
            amount: 0.006,
          },
          imageInput: {
            tokens: 500,
            pricePerMillion: 8,
            amount: 0.004,
          },
          imageOutput: {
            tokens: 4000,
            pricePerMillion: 30,
            amount: 0.12,
          },
        },
        pricesCheckedOn: '2026-12-01',
      },
    })
  },
)

test('model without Model prices yields no Cost estimate', () => {
  const usage = {
    textInput: 1200,
    imageInput: 500,
    imageOutput: 4000,
  }

  expect(estimateCost('gateway-image-1', usage)).toEqual({
    ok: false,
    reason: 'no-model-prices',
    model: 'gateway-image-1',
  })
})

test.each(['gpt-image-2.6-flare', 'gateway-image-1'])(
  'missing usage of %s yields no Cost estimate',
  (model) => {
    expect(estimateCost(model, undefined)).toEqual({ ok: false, reason: 'no-token-usage' })
  },
)

test('complete usage yields the token counts', () => {
  const usage = {
    input_tokens_details: { text_tokens: 20, image_tokens: 0 },
    output_tokens: 1056,
  }

  expect(tokenUsage(usage)).toEqual({
    textInput: 20,
    imageInput: 0,
    imageOutput: 1056,
  })
})

test.each([
  ['usage', undefined],
  ['input-token split', { input_tokens: 20, output_tokens: 1056 }],
  ['text token count', { input_tokens_details: { image_tokens: 0 }, output_tokens: 1056 }],
  ['image token count', { input_tokens_details: { text_tokens: 20 }, output_tokens: 1056 }],
  ['output token count', { input_tokens_details: { text_tokens: 20, image_tokens: 0 } }],
])('missing %s yields no token usage', (_missing, usage) => {
  expect(tokenUsage(usage)).toBeUndefined()
})
