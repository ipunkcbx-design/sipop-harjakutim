const { defineConfig, devices } = require('@playwright/test');
const baseURL = process.env.SIPOP_BASE_URL || 'https://ipunkcbx-design.github.io/sipop-harjakutim/';
module.exports = defineConfig({
  testDir: './tests/e2e', fullyParallel: true, forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0, workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure', video: 'retain-on-failure', actionTimeout: 10000, navigationTimeout: 30000 },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1365, height: 900 } } },
    { name: 'chromium-mobile', use: { ...devices['Pixel 7'] } }
  ]
});
