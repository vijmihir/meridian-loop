// Existing JSON documents can be opened directly. Every write holds the lock from read through commit.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import lockfile from 'proper-lockfile';
import pg from 'pg';

function fileBackend() {
  const file = process.env.MERIDIAN_STATE || (process.env.VERCEL ? path.join(os.tmpdir(), 'meridian-state.json') : path.resolve('data/state.json'));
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

function postgresBackend(url) {
  const host = new URL(url).hostname;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(host);
  const pool = new pg.Pool({ connectionString: url, max: 4, connectionTimeoutMillis: 10000, ssl: local ? false : { rejectUnauthorized: true } });
  let schema;
  function initialize() {
    schema ??= (async () => {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query('SELECT pg_advisory_xact_lock(92617001)');
        await client.query('CREATE TABLE IF NOT EXISTS meridian_state (id int primary key, version bigint not null, data jsonb not null, updated_at timestamptz not null default now())');
        await client.query('COMMIT');
      } catch (err) { await client.query('ROLLBACK'); throw err; }
      finally { client.release(); }
    })().catch(err => { schema = undefined; throw err; });
    return schema;
  }
  return {
    kind: 'postgres',
    async read() {
      await initialize();
      return (await pool.query('SELECT data FROM meridian_state WHERE id=1')).rows[0]?.data ?? null;
    },
    async update(change) {
      await initialize();
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        // Also serializes first use, when there is no row to lock yet.
        await client.query('SELECT pg_advisory_xact_lock(92617002)');
        const { rows } = await client.query('SELECT data FROM meridian_state WHERE id=1 FOR UPDATE');
        const next = await change(rows[0]?.data ?? null);
        if (next !== undefined) await client.query(
          'INSERT INTO meridian_state(id,version,data) VALUES(1,1,$1) ON CONFLICT(id) DO UPDATE SET data=excluded.data, version=meridian_state.version+1, updated_at=now()',
          [JSON.stringify(next)]);
        await client.query('COMMIT');
      } catch (err) { await client.query('ROLLBACK'); throw err; }
      finally { client.release(); }
    },
  };
}
export const backend = process.env.DATABASE_URL ? postgresBackend(process.env.DATABASE_URL) : fileBackend();
