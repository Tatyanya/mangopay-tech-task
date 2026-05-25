import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration.
 * Docs: https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',

  /* Run tests in files in parallel */
  fullyParallel: true,

  /* Fail the build on CI if you accidentally left test.only in the source */
  forbidOnly: !!process.env.CI,

  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,

  /* Opt out of parallel tests on CI for stability */
  workers: process.env.CI ? 1 : undefined,

  /* Reporter configuration */
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  /* Shared settings for all the projects below */
  use: {
    baseURL: 'https://www.google.com/maps?hl=en',

    /* Collect trace on first retry – invaluable for CI triage */
    trace: 'on-first-retry',

    /* Capture screenshot on failure */
    screenshot: 'only-on-failure',

    /* Capture video on first retry */
    video: 'on-first-retry',

    /* Extra HTTP headers */
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
  },

  /* Configure projects for major browsers */
  projects: [

    // >>> UI tests 
    {
      name: 'chromium-ui',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Chrome']
      },
    },
    {
      name: 'firefox-ui',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Firefox']
      },
    },

    // >>>>>> API tests 
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: 'https://geocoding-api.open-meteo.com',
      },
    },
  ],

  /* Output directory for test artifacts */
  outputDir: 'test-results/',

  /* Global timeout (ms) */
  timeout: 60_000,

  /* Expect timeout */
  expect: {
    timeout: 10_000,
  },
});
