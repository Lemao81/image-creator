import type { Page } from '@playwright/test'
import { expect } from '../fixtures'

export async function chooseOption(window: Page, fieldName: string, label: string): Promise<void> {
  const field = window.getByRole('combobox', { name: fieldName })
  await field.click()
  await window.getByRole('option', { name: label, exact: true }).click()
  await expect(field).toContainText(label)
}
