import { defineConfig } from '@playwright/test';
require('dotenv').config();
export default defineConfig({
  /* ---------------- BASIC ---------------- */
  timeout: 120000,
  retries: 0,

  /* ---------------- EXPECT ---------------- */
  expect: {
    timeout: 30000,
  },

/* ---------------- REPORTERS ---------------- */
reporter: [
  ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ['json', { outputFile: 'test-results/results.json' }],
  ['list'],
  ['allure-playwright']
],




  /* ---------------- SHARED SETTINGS ---------------- */
  use: {
    /* Browser UI */
    headless: false,
    slowMo: 400,
    viewport: null,

    /* Timeouts */
    actionTimeout: 60000,
    navigationTimeout: 60000,

    /* 📸 Screenshots (PASS + FAIL) */
    screenshot: 'on',

    /* 🎥 Video */
    video: 'retain-on-failure',

    /* 🧠 Trace */
    trace: 'on-first-retry',

    /* Stability */
    launchOptions: {
      args: ['--start-maximized'],
    },
  },

  /* ---------------- PROJECTS ---------------- */
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
      },
    }
  ],
});
