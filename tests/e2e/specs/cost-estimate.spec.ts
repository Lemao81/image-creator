import { expect, test } from '../fixtures'
import { generate, openMainView } from '../helpers/generation-helpers'

const firstPrompt = 'A watercolour fox in a snowy forest'
const secondPrompt = 'A pencil sketch of a lighthouse at dusk'

test('generate shows the cost estimate', async ({ window, fakeImageApi }) => {
  fakeImageApi.serveTokenUsage({
    textInput: 1200,
    imageInput: 500,
    imageOutput: 4000,
  })

  await openMainView(window, fakeImageApi)
  await generate(window, firstPrompt)

  await expect(window.getByText('≈ $0.130')).toBeVisible()
})

test('hovering shows the cost breakdown', async ({ window, fakeImageApi }) => {
  fakeImageApi.serveTokenUsage({
    textInput: 1200,
    imageInput: 500,
    imageOutput: 4000,
  })

  await openMainView(window, fakeImageApi)
  await generate(window, firstPrompt)
  await window.getByRole('button', { name: '≈ $0.130' }).hover()

  await expect(window.getByText('Text input: 1,200 tokens × $5 / 1M = $0.006')).toBeVisible()
  await expect(window.getByText('Image input: 500 tokens × $8 / 1M = $0.004')).toBeVisible()
  await expect(window.getByText('Image output: 4,000 tokens × $30 / 1M = $0.120')).toBeVisible()
  await expect(window.getByText('Prices as of 2026-12-01')).toBeVisible()
})

test('browsing shows each cost estimate', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi)
  fakeImageApi.serveTokenUsage({
    textInput: 20,
    imageInput: 0,
    imageOutput: 1056,
  })

  await generate(window, firstPrompt)
  fakeImageApi.serveTokenUsage({
    textInput: 40,
    imageInput: 0,
    imageOutput: 4160,
  })

  await generate(window, secondPrompt)
  await expect(window.getByText('≈ $0.125')).toBeVisible()

  await window.getByRole('button', { name: 'Previous Candidate' }).click()

  await expect(window.getByText('≈ $0.032')).toBeVisible()
  await expect(window.getByText('≈ $0.125')).toBeHidden()
})

test('missing token usage shows no cost estimate', async ({ window, fakeImageApi }) => {
  fakeImageApi.omitTokenUsage()

  await openMainView(window, fakeImageApi)
  await generate(window, firstPrompt)

  await expect(window.getByText('No cost estimate (no token usage reported)')).toBeVisible()
})

test('unpriced model shows no cost estimate', async ({ window, fakeImageApi }) => {
  await openMainView(window, fakeImageApi, 'gpt-image-3')
  await generate(window, firstPrompt)

  await expect(window.getByText('No cost estimate (no prices for gpt-image-3)')).toBeVisible()
})
