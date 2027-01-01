import { defineConfig } from '@playwright/test'

// The tests build the site by themselves, once for each way of counting visits. See tests/site.ts.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  globalSetup: './tests/build.ts',
  use: { channel: process.env.CI ? undefined : 'chrome' },
})
