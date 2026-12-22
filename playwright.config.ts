import { defineConfig } from '@playwright/test';
import path from 'node:path';
import os from 'node:os';
import { randomUUID } from 'node:crypto';
const port = Number(process.env.E2E_PORT || 4187);
const baseURL = 'http://127.0.0.1:' + port;
export default defineConfig({
  testDir: './tests', testMatch: '**/*.spec.ts', workers: 1, timeout: 60000,
  use: { baseURL, trace: 'retain-on-failure', ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : {}) },
  webServer: { command: 'node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ' + port,
    url: baseURL + '/api/health', timeout: 90000, reuseExistingServer: false,
    env: { MERIDIAN_STATE: path.join(os.tmpdir(),'meridian-story-' + randomUUID() + '.json'), DATABASE_URL: '', RATE_LIMIT:'0', ANTHROPIC_API_KEY:'', DEMO_MODE:'1' } }
});
