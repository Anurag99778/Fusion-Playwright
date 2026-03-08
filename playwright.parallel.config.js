import { defineConfig } from '@playwright/test';

export default defineConfig({
  timeout: 120000,
  retries: 0,
  workers: 4,
//fully parallel execution :true

  expect: { timeout: 30000 },

  reporter: [ ['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }] ],

  use: {
    headless: true,
    slowMo: 0,
    viewport: { width: 1280, height: 800 },
    actionTimeout: 60000,
    navigationTimeout: 60000,
    screenshot: 'off',
    video: 'off',
    trace: 'on-first-retry',
    launchOptions: { args: ['--no-sandbox'] },
  },

  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
});
