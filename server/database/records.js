import { isDeepStrictEqual } from 'node:util';

const listTables = {
  accounts: 'accounts', sessions: 'sessions', notifications: 'notifications', saved_searches: 'saved',
  bookmarks: 'bookmarks', documents: 'docs', drafts: 'drafts', events: 'events', outbox: 'outbox',
};

export const tables = [
  'companies', 'accounts', 'sessions', 'facilities', 'certificates', 'certificate_reviews',
  'products', 'product_evidence', 'rfqs', 'invitations', 'quotes', 'quote_revisions', 'sample_requests',
  'notifications', 'saved_searches', 'bookmarks', 'documents', 'drafts', 'events', 'outbox', 'settings',
];
const key = (...parts) => JSON.stringify(parts);
const certificateKey = (makerId, c) => key(makerId, c.siteId || null, c.name);

function encode(state) {
  const rows = Object.fromEntries(tables.map(table => [table, []]));
  const put = (table, id, data) => rows[table].push({ id, position: rows[table].length, data });
  for (const [kind, companies] of [['brand', state.brands], ['maker', state.manufacturers]]) {
    for (const { sites, certifications, ...company } of companies) {
      put('companies', company.id, { kind, company });
      for (const site of sites ?? []) put('facilities', key(company.id, site.id), { ...site, factoryId: company.id });
      for (const { history, ...certificate } of certifications ?? []) {
        const id = certificateKey(company.id, certificate);
        put('certificates', id, { ...certificate, factoryId: company.id, hasHistory: history !== undefined });
        for (const [i, review] of (history ?? []).entries())
          put('certificate_reviews', key(id, i), { certificateId: id, review });
      }
    }
  }
  for (const { evidenceRefs, ...product } of state.products) {
    put('products', product.slug, product);
    for (const ref of evidenceRefs ?? []) {
      const certificateId = certificateKey(ref.makerId, ref);
      put('product_evidence', key(product.slug, certificateId), { productId: product.slug, certificateId, ref });
    }
  }
  for (const { makerIds, ...rfq } of state.rfqs) {
    put('rfqs', rfq.id, rfq);
    for (const makerId of makerIds) put('invitations', key(rfq.id, makerId), { rfqId: rfq.id, makerId });
  }
  for (const { revisions, sampleRequestedAt, ...quote } of state.quotes) {
    put('quotes', quote.id, quote);
    for (const [i, revision] of (revisions ?? []).entries())
      put('quote_revisions', key(quote.id, i), { quoteId: quote.id, revision });
    if (sampleRequestedAt) put('sample_requests', quote.id, { quoteId: quote.id, sampleRequestedAt });
  }
  for (const [table, field] of Object.entries(listTables))
    for (const record of state[field]) put(table, record.id, record);
  put('settings', 'pilot', state.pilot);
  return rows;
}

const values = (rows, table) => rows[table].map(row => row.data);
function groupBy(records, key) {
  const groups = new Map();
  for (const record of records) {
    const id = record[key];
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(record);
  }
  return id => groups.get(id) ?? [];
}
export function decode(rows) {
  const state = { materialized: true, brands: [], manufacturers: [] };
  const reviews = groupBy(values(rows, 'certificate_reviews'), 'certificateId');
  const sites = groupBy(values(rows, 'facilities'), 'factoryId');
  const certificates = groupBy(rows.certificates.map(({id,data}) => {
    const { hasHistory, ...certificate } = data;
    return hasHistory ? { ...certificate, history: reviews(id).map(item => item.review) } : certificate;
  }), 'factoryId');
  for (const { kind, company } of values(rows, 'companies')) {
    if (kind === 'brand') state.brands.push(company);
    else {
      const layout = sites(company.id).map(({ factoryId, ...site }) => site);
      const certs = certificates(company.id).map(({ factoryId, ...certificate }) => certificate);
      state.manufacturers.push({ ...company, ...(layout.length && { sites: layout }), certifications: certs });
    }
  }
  const evidence = groupBy(values(rows, 'product_evidence'), 'productId');
  state.products = values(rows, 'products').map(p => ({ ...p, evidenceRefs: evidence(p.slug).map(item => item.ref) }));
  const invitations = groupBy(values(rows, 'invitations'), 'rfqId');
  state.rfqs = values(rows, 'rfqs').map(r => ({ ...r, makerIds: invitations(r.id).map(invite => invite.makerId) }));
  const revisions = groupBy(values(rows, 'quote_revisions'), 'quoteId');
  const samples = new Map(values(rows, 'sample_requests').map(item => [item.quoteId, item.sampleRequestedAt]));
  state.quotes = values(rows, 'quotes').map(q => {
    const history = revisions(q.id);
    return { ...q, ...(history.length && { revisions: history.map(item => item.revision) }),
      ...(samples.has(q.id) && { sampleRequestedAt: samples.get(q.id) }) };
  });
  for (const [table, field] of Object.entries(listTables)) state[field] = values(rows, table);
  state.pilot = rows.settings.find(row => row.id === 'pilot')?.data ?? {};
  return state;
}

// One SQL statement gives every reader a consistent snapshot while other processes write.
const select = 'SELECT jsonb_build_object(' + tables.map(table =>
  "'" + table + "', (SELECT COALESCE(jsonb_agg(to_jsonb(r) ORDER BY position, id), '[]'::jsonb) FROM meridian_" + table + ' r)').join(', ') + ') AS records';

export async function readRows(db) {
  return (await db.query(select)).rows[0].records;
}

export async function writeRows(client, previous, state) {
  const next = encode(state);
  for (const table of [...tables].reverse()) {
    const keep = new Set(next[table].map(row => row.id));
    const removed = previous[table].filter(row => !keep.has(row.id)).map(row => row.id);
    if (removed.length) await client.query('DELETE FROM meridian_' + table + ' WHERE id = ANY($1::text[])', [removed]);
  }
  for (const table of tables) {
    const before = new Map(previous[table].map(row => [row.id, row]));
    const changes = next[table].filter(row => {
      const prior = before.get(row.id);
      return !prior || row.position !== prior.position || !isDeepStrictEqual(row.data, prior.data);
    });
    if (changes.length) await client.query(
      'INSERT INTO meridian_' + table + ' (id,position,data) SELECT id,position,data FROM jsonb_to_recordset($1::jsonb)' +
      ' AS r(id text, position integer, data jsonb) ON CONFLICT (id) DO UPDATE SET position = excluded.position, data = excluded.data',
      [JSON.stringify(changes)],
    );
  }
}
