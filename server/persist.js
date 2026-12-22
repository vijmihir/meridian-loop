// Existing JSON documents can be opened directly. Every write holds the lock from read through commit.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import lockfile from 'proper-lockfile';
import { postgresBackend } from './database/postgres.js';

function fileBackend() {
  const file = process.env.MERIDIAN_STATE;
  async function read() {
    let raw;
    try { raw = await fs.readFile(file, 'utf8'); }
    catch (err) { if (err.code === 'ENOENT') return null; throw err; }
    try { return JSON.parse(raw); }
    catch { await fs.copyFile(file, file + '.broken-' + Date.now()); return null; }
  }
  return {
    kind: 'file', read,
    async update(change) {
      await fs.mkdir(path.dirname(file), { recursive: true });
      const release = await lockfile.lock(file, { realpath: false, retries: { retries: 100, minTimeout: 5, maxTimeout: 150, randomize: true } });
      try {
        const next = await change(await read());
        if (next !== undefined) {
          const tmp = file + '.' + crypto.randomUUID() + '.tmp';
          try { await fs.writeFile(tmp, JSON.stringify(next)); await fs.rename(tmp, file); }
          finally { await fs.rm(tmp, { force: true }); }
        }
      } finally { await release(); }
    },
  };
}

// File storage is available only when explicitly selecting an isolated fixture.
const url = process.env.DATABASE_URL;
export const backend = url ? postgresBackend(url) : process.env.MERIDIAN_STATE ? fileBackend() : {
  kind: 'unconfigured',
  read() { throw new Error('DATABASE_URL is required for the shared application.'); },
  update() { throw new Error('DATABASE_URL is required for the shared application.'); },
};
