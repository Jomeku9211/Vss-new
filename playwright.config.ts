import { defineConfig, devices } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5176';
const QUICK = process.env.PW_QUICK === '1' || process.env.PLAYWRIGHT_QUICK === '1';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: QUICK ? 1 : undefined,
  use: {
    baseURL: BASE_URL,
    headless: QUICK ? true : false,
    viewport: { width: 1280, height: 800 },
    video: QUICK ? 'off' : 'retain-on-failure',
    trace: QUICK ? 'off' : 'retain-on-failure',
    screenshot: QUICK ? 'off' : 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
