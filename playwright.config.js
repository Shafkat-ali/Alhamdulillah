import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.ALHAMDULILLAH_PORT || 4173);
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:' + port + '/Alhamdulillah/', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: process.env.ALHAMDULILLAH_BROWSER || undefined } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: process.env.ALHAMDULILLAH_BROWSER || undefined } },
  ],
  webServer: {
    command: 'node scripts/serve.mjs',
    url: 'http://127.0.0.1:' + port + '/Alhamdulillah/',
    env: { ALHAMDULILLAH_PORT: String(port) },
  },
});
