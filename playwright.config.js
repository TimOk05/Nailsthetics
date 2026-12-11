import { defineConfig } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';

const port = Number(process.env.PORT || 4431);
const baseURL = `http://127.0.0.1:${port}/Nailsthetics/`;

export default defineConfig({
  testDir: './tests',
  outputDir: path.join(os.tmpdir(), 'nailsthetics-review', 'test-results'),
  workers: 1,
  use: { baseURL, launchOptions: { args: ['--enable-unsafe-swiftshader'] } },
  webServer: {
    command: 'node scripts/server.mjs --dist',
    url: baseURL,
    env: { PORT: String(port) },
  },
});
