import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  use: { baseURL: 'http://127.0.0.1:4322' },
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4322 --strictPort',
    url: 'http://127.0.0.1:4322',
  },
});
