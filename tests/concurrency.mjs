import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const fixture = await mkdtemp(join(tmpdir(), 'meridian-concurrency-'));
const env = { ...process.env, MERIDIAN_STATE: join(fixture, 'state.json'), DATABASE_URL: process.env.MERIDIAN_TEST_DATABASE_URL || '', DEMO_MODE: '1' };
const workers = [];
async function worker() {
  const child = fork(new URL('./server-worker.mjs', import.meta.url), { env });
  workers.push(child);
  const [port] = await once(child, 'message');
  return 'http://127.0.0.1:' + port + '/api';
}
async function request(base, path, body, cookie) {
  const headers = { ...(cookie && { cookie }), ...(body && { 'content-type': 'application/json' }) };
  const res = await fetch(base + path, { headers, ...(body && { method: 'POST', body: JSON.stringify(body) }) });
  return { status: res.status, data: await res.json(), cookie: res.headers.get('set-cookie')?.split(';')[0] };
}
try {
  const [one, two] = await Promise.all([worker(), worker()]);
  assert.equal((await request(one, '/reset', {})).status, 200);
  const brand = (await request(one, '/session', {id:'harbour-thread'})).cookie;
  const a = (await request(two, '/session', {id:'kaveri-organic-knits'})).cookie;
  const b = (await request(one, '/session', {id:'hue-jersey-works'})).cookie;

  const brief = await request(one, '/matching/extract', {text:'500 organic cotton T-shirts, under US$8, in 10 weeks'}, brand);
  assert.equal(brief.data.quantity, 500);
  const matches = await request(two, '/matching/results', brief.data, brand);
  assert.equal(matches.data.length, 3);
  assert.ok(matches.data.every(m => m.eligible && m.meetsAll && m.parts.length));
  assert.ok(!matches.data.some(m => m.id === 'erode-circular-yarns'));
  const details = {title:'Concurrency fixture',quantity:500,requirements:brief.data,submissionId:'concurrency-suite'};
  assert.equal((await request(two, '/rfqs', {...details,makerIds:['erode-circular-yarns']}, brand)).status,409);
  const body = {...details,makerIds:['kaveri-organic-knits','hue-jersey-works']};
  const [first, retry] = await Promise.all([request(one,'/rfqs',body,brand),request(two,'/rfqs',body,brand)]);
  assert.deepEqual([first.status,retry.status].sort(), [200,201]);
  assert.equal(first.data.id, retry.data.id);
  const route = '/rfqs/' + first.data.id;
  const replies = await Promise.all([
    request(one,route+'/quote',{unitPrice:7.60,moq:300,leadTimeDays:35},a),
    request(two,route+'/quote',{unitPrice:7.75,moq:400,leadTimeDays:41},b),
  ]);
  assert.deepEqual(replies.map(r=>r.status),[200,200]);
  const result = await request(one,route,undefined,brand);
  assert.deepEqual(result.data.quotes.map(q=>q.unitPrice).sort(),[7.60,7.75]);
  const privateView = await request(two,route,undefined,a);
  assert.equal(privateView.data.quotes.length,1);
  const sample = await request(two,route+'/sample',{makerId:'kaveri-organic-knits'},brand);
  assert.equal(sample.status,200);
  assert.equal((await request(one,route,undefined,a)).data.quotes[0].sampleRequestedAt,sample.data.sampleRequestedAt);
  console.log('Two-server RFQ and quote concurrency passed (' + (env.DATABASE_URL?'PostgreSQL':'file') + ')');
} finally {
  await Promise.all(workers.map(child => child.exitCode === null ? (child.kill(), once(child,'exit')) : Promise.resolve()));
  await rm(fixture,{recursive:true,force:true});
}
