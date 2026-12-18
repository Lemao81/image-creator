import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e/specs',
  outputDir: 'test-results/local',
  reporter: 'list',
})
