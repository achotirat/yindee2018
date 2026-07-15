import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://localhost:3100' },
  webServer: {
    command: 'npm run e2e:server',
    port: 3100,
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    env: { INQUIRY_DRY_RUN: '1' },
  },
});
