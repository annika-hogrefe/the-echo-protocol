import { defineConfig } from '@playwright/test';

const url = 'http://localhost:4173/the-echo-protocol/';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: url },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url,
    reuseExistingServer: false,
  },
});
