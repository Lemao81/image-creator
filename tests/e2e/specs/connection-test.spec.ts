import { fakeApiKey, fakeModel, wrongApiKey } from '../constants'
import { expect, test } from '../fixtures'
import { closedPortBaseUrl } from '../helpers/network-helpers'
import { fillSettings, saveSettings } from '../helpers/settings-helpers'

test('test connection with unsaved settings succeeds', async ({ window, fakeImageApi }) => {
  await fillSettings(window, {
    baseUrl: fakeImageApi.baseUrl,
    apiKey: fakeApiKey,
    model: fakeModel,
  })

  await window.getByRole('button', { name: 'Test connection' }).click()

  await expect(window.getByRole('alert')).toHaveText('Connection works')
})

test('test connection with the stored key succeeds', async ({ window, fakeImageApi }) => {
  await saveSettings(window, {
    baseUrl: fakeImageApi.baseUrl,
    apiKey: fakeApiKey,
    model: fakeModel,
  })

  await expect(window.getByLabel('API key')).toHaveValue('')
  await window.getByRole('button', { name: 'Test connection' }).click()

  await expect(window.getByRole('alert')).toHaveText('Connection works')
})

test('test connection with a wrong key shows the error', async ({ window, fakeImageApi }) => {
  await fillSettings(window, {
    baseUrl: fakeImageApi.baseUrl,
    apiKey: wrongApiKey,
    model: fakeModel,
  })

  await window.getByRole('button', { name: 'Test connection' }).click()

  const alert = window.getByRole('alert')
  await expect(alert).toContainText('Connection failed')
  await expect(alert).toContainText('401')
  await expect(alert).toContainText('Incorrect API key provided')
})

test('test connection with a web page url shows the error', async ({ window, fakeImageApi }) => {
  fakeImageApi.serveWebPage()
  await fillSettings(window, {
    baseUrl: fakeImageApi.baseUrl,
    apiKey: fakeApiKey,
    model: fakeModel,
  })

  await window.getByRole('button', { name: 'Test connection' }).click()

  const alert = window.getByRole('alert')
  await expect(alert).toContainText('Connection failed')
  await expect(alert).toContainText('Image API sent an unexpected response: not JSON')
})

test('test connection with an unreachable url shows the error', async ({ window }) => {
  const baseUrl = await closedPortBaseUrl()
  await fillSettings(window, {
    baseUrl,
    apiKey: fakeApiKey,
    model: fakeModel,
  })

  await window.getByRole('button', { name: 'Test connection' }).click()

  const alert = window.getByRole('alert')
  await expect(alert).toContainText('Connection failed')
  await expect(alert).toContainText('ECONNREFUSED')
})
