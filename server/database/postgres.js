import pg from 'pg';
import { readRows, writeRows, decode } from './records.js';

export function makePool(connectionString) {
  let url;
  try { url = new URL(connectionString); }
  catch { throw new Error('DATABASE_URL must be a PostgreSQL connection URL.'); }
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('DATABASE_URL must be a PostgreSQL connection URL.');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (!local) url.searchParams.set('sslmode', 'verify-full');
  return new pg.Pool({ connectionString: url.href, max: 4, connectionTimeoutMillis: 10000, ssl: local ? false : { rejectUnauthorized: true } });
}
export const storeLock = client => client.query('SELECT pg_advisory_xact_lock(92617002)');

export function postgresBackend(url) {
  let pool;
  const db = () => pool ??= makePool(url);
  function check(rows) {
    if (!rows.settings.some(row => row.id === 'pilot'))
      throw new Error('The database needs initialization. Run npm run db:migrate.');
    return decode(rows);
  }
  return {
    kind: 'postgres',
    async read() { return check(await readRows(db())); },
    async update(change) {
      const client = await db().connect();
      try {
        await client.query('BEGIN');
        await storeLock(client);
        const rows = await readRows(client);
        const next = await change(check(rows));
        if (next !== undefined) await writeRows(client, rows, next);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally { client.release(); }
    },
  };
}
