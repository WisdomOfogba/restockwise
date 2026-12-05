import { defineConfig } from '@playwright/test'

/**
 * Prototype UI tests. Runs against a production build of the prototype (`next build && next start`).
 * Run from apps/web: `pnpm test:e2e`. See docs/PROTOTYPE.md §5.
 */
const PORT = Number(process.env.E2E_PORT ?? 3210)

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  expect: { timeout: 7_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
    screenshot: 'only-on-failure',
    locale: 'en-NG',
  },
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}/home`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    {
      name: 'mobile',
      use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, hasTouch: true },
      testIgnore: /(desktop|layout)\.spec\.ts/,
    },
    {
      name: 'desktop',
      use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } },
      testMatch: /desktop\.spec\.ts/,
    },
    {
      name: 'layout',
      use: { browserName: 'chromium' },
      testMatch: /layout\.spec\.ts/,
    },
  ],
})
