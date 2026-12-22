import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { decode, readRows, writeRows } from './records.js';
import { makePool, storeLock } from './postgres.js';
import { initialState } from './state.js';

const migrations = ['001_relational_store.sql', '002_archive_legacy.sql', '003_shop_bedding.sql'];

export async function migrate(url, { dryRun = false } = {}) {
  const pool = makePool(url);
  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL lock_timeout = '10s'");
      await storeLock(client);
      await client.query('CREATE TABLE IF NOT EXISTS meridian_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
      const applied = new Set((await client.query('SELECT version FROM meridian_migrations')).rows.map(row => row.version));
      for (const name of migrations) {
        if (applied.has(name)) continue;
        if (name === '002_archive_legacy.sql') {
          const { rows: [rel] } = await client.query("SELECT to_regclass('public.meridian_state') AS legacy");
          let source;
          if (rel.legacy) {
            // Blocks legacy writes, including writers outside the app, for the duration of the copy.
            await client.query('LOCK TABLE public.meridian_state IN SHARE ROW EXCLUSIVE MODE');
            source = (await client.query('SELECT data FROM public.meridian_state WHERE id = 1')).rows[0]?.data;
          }
          const previous = await readRows(client);
          if (Object.values(previous).some(records => records.length))
            throw new Error('The migration target already contains data. Aborting to avoid overwriting records.');
          const state = initialState(source);
          await writeRows(client, previous, state);
          const imported = decode(await readRows(client));
          for (const field of ['brands','manufacturers','products','rfqs','quotes','notifications','saved','events','docs','outbox'])
            if (state[field].length !== imported[field].length) throw new Error('Import count mismatch for ' + field);
        }
        await client.query(await readFile(fileURLToPath(new URL('./migrations/' + name, import.meta.url)), 'utf8'));
        await client.query('INSERT INTO meridian_migrations(version) VALUES ($1)', [name]);
      }
      await client.query(dryRun ? 'ROLLBACK' : 'COMMIT');
      return migrations.filter(name => !applied.has(name));
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally { client.release(); }
  } finally { await pool.end(); }
}
