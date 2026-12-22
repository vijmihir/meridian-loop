import { defineConfig } from '@playwright/test';
import path from 'node:path';
import os from 'node:os';
import { randomUUID } from 'node:crypto';
const port = Number(process.env.E2E_PORT || 4187);
const baseURL = 'http://127.0.0.1:' + port;
const testDatabase = process.env.MERIDIAN_TEST_DATABASE_URL || '';
const fixture = path.join(os.tmpdir(),'meridian-story-' + randomUUID() + '.json');
const server = (p:number) => ({
  command: 'node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ' + p,
  url: 'http://127.0.0.1:' + p + '/api/health', timeout: 90000, reuseExistingServer: false,
  env: { MERIDIAN_STATE: fixture, DATABASE_URL:testDatabase, RATE_LIMIT:'0', ANTHROPIC_API_KEY:'', ANTHROPIC_AUTH_TOKEN:'', DEMO_MODE:'1' },
});
export default defineConfig({
  testDir: './tests', testMatch: '**/*.spec.ts', workers: 1, timeout: 60000,
  use: { baseURL, trace: 'retain-on-failure', ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : {}) },
  webServer: testDatabase ? [server(port),server(port+1)] : server(port)
});
