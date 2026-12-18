import { expect, test } from '../fixtures'

test('launch renders the app', async ({ window }) => {
  await expect(window.getByRole('main')).toBeAttached()
})
