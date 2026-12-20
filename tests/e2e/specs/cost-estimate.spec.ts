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
