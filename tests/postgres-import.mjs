import assert from 'node:assert/strict';
import { seedActivity } from '../data/scenarios.js';
import { migrate } from '../server/database/migrate.js';
import { makePool } from '../server/database/postgres.js';
import { decode, readRows } from '../server/database/records.js';

const url = process.env.MERIDIAN_TEST_DATABASE_URL;
if (!url) throw new Error('Set MERIDIAN_TEST_DATABASE_URL to an empty disposable PostgreSQL database.');
const db = makePool(url);
try {
  const { rows } = await db.query("SELECT count(*)::int AS n FROM pg_tables WHERE schemaname = 'public'");
  assert.equal(rows[0].n, 0, 'Import test requires an empty disposable database');
  const legacy = {
    ...seedActivity(1_800_000_000_000),
    manufacturers: [], brands: [], edits: { 'kaveri-organic-knits': { about: 'Previously edited factory profile' } },
    productEdits: { 'harbour-crew': { price: 42.75 } },
    docs: [{ id: 'doc-existing', owner: 'harbour-thread', name: 'Fit notes', kind: 'techpack', type: 'application/pdf', data: 'e30=' }],
    outbox: [], events: [{ type: 'profile_edit', who: 'kaveri-organic-knits', at: '2027-01-01T00:00:00Z' }],
  };
  legacy.quotes[0] = { ...legacy.quotes[0], revisions: [legacy.quotes[0]], sampleRequestedAt: '2027-01-02T00:00:00Z' };
  await db.query('CREATE TABLE meridian_state (id int PRIMARY KEY, version bigint NOT NULL, data jsonb NOT NULL)');
  await db.query('INSERT INTO meridian_state VALUES (1,9,$1)', [JSON.stringify(legacy)]);
  assert.equal((await migrate(url,{dryRun:true})).length,2);
  assert.equal((await db.query("SELECT to_regclass('public.meridian_companies') AS table_name")).rows[0].table_name,null);
  assert.equal((await migrate(url)).length,2);
  assert.deepEqual(await migrate(url),[]);
  const original=(await db.query('SELECT data, version FROM meridian_state')).rows[0];
  assert.deepEqual(original.data,legacy);
  assert.equal(original.version,'9');
  await assert.rejects(db.query('UPDATE meridian_state SET version = 10'), { code:'55000' });
  const state=decode(await readRows(db));
  assert.deepEqual(state.quotes,legacy.quotes);
  assert.deepEqual(state.rfqs,legacy.rfqs);
  assert.deepEqual(state.notifications,legacy.notifications);
  assert.deepEqual(state.saved,legacy.saved);
  assert.deepEqual(state.docs,legacy.docs);
  assert.equal(state.manufacturers.find(m=>m.id==='kaveri-organic-knits').about,'Previously edited factory profile');
  assert.equal(state.products.find(p=>p.slug==='harbour-crew').price,42.75);
  assert.equal(state.events[0].type,'profile_edit');
  await assert.rejects(db.query("INSERT INTO meridian_quotes VALUES ('bad',0,'{\"rfqId\":\"missing\",\"makerId\":\"kaveri-organic-knits\"}'::jsonb)"),{code:'23503'});
  console.log('Legacy import preserved records and revisions, dry run rolled back, and repeat migration made no changes.');
} finally { await db.end(); }
