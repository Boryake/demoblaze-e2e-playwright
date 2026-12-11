import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',

  // One flow, one test: no need for parallelism. Also avoids hammering a public demo site.
  fullyParallel: false,
  workers: 1,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,

  // The demo backend latency varies a lot: api.demoblaze.com was measured answering in
  // ~0.2s on a good run and in ~4.5s per call on a slow one (2026-12-10), and the flow chains
  // about eight API calls. Timeouts are sized for the slow case so latency alone never fails
  // the test: 120s per test, 30s per expectation, 15s per action, 45s per navigation.
  timeout: 120_000,
  expect: { timeout: 30_000 },

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.demoblaze.com',
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
