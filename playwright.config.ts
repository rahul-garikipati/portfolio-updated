import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  workers: 4,
  // Uses the installed Google Chrome. Set PW_CHANNEL=chromium after `npx playwright install chromium`.
  use: { baseURL: 'http://localhost:4317', channel: process.env.PW_CHANNEL || 'chrome' },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4317 --strictPort',
    url: 'http://localhost:4317',
    reuseExistingServer: false,
    env: { ANTHROPIC_API_KEY: '' },
  },
});
