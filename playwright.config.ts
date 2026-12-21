import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://127.0.0.1:3000', browserName: 'chromium' },
  webServer: [
    { command: 'npm run pb', url: 'http://127.0.0.1:8090/api/health', reuseExistingServer: true, timeout: 60000 },
    { command: 'npm run dev', url: 'http://127.0.0.1:3000', reuseExistingServer: true, timeout: 60000 }
  ]
});
