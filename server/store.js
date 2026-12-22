// Portals share the same transactional store. The in-memory view exists only for the current request.
import { AsyncLocalStorage } from 'node:async_hooks';
import crypto from 'node:crypto';
import { enrichMaker } from '../data/enrich.js';
import { backend } from './persist.js';
import { initialState, account } from './database/state.js';

export const MAX_JOINED = 200;
export const MAX_DOCS = 60;

const requests = new AsyncLocalStorage();
let latest = initialState();
const state = () => requests.getStore()?.data ?? latest;
const companyCache = new WeakMap();
const companiesChanged = () => companyCache.delete(state());

// Legacy CLI code can read the latest committed snapshot without an HTTP request.
export async function ready() {
  await backend.update(raw => {
    latest = initialState(raw);
    return raw ? undefined : latest;
  });
}
export async function snapshot(action) {
  const raw = await backend.read();
  if (!raw) await ready();
  return requests.run({ data: raw ? initialState(raw) : latest }, action);
}
export async function transaction(action) {
  let result, committed;
  await backend.update(async raw => {
    const ctx = { data: initialState(raw), writable: true, dirty: false };
    result = await requests.run(ctx, action);
    committed = ctx.data;
    return ctx.dirty || !raw ? ctx.data : undefined;
  });
  latest = committed;
  return result;
}
export function save() {
  const ctx = requests.getStore();
  if (!ctx?.writable) throw new Error('A store mutation requires a transaction');
  ctx.dirty = true;
}
// Existing route handlers call flush before responding. The HTTP boundary commits the entire command.
export const flush = () => Promise.resolve();
export const storageKind = () => backend.kind;

function build() {
  const makers = state().manufacturers.map(enrichMaker);
  const brandsAll = state().brands;
  const cache = { makers, brands: brandsAll, makerById: new Map(makers.map((m) => [m.id, m])), brandById: new Map(brandsAll.map((b) => [b.id, b])) };
  companyCache.set(state(), cache);
  return cache;
}
const C = () => companyCache.get(state()) || build();
export const getManufacturers = () => C().makers;
export const getBrands = () => C().brands;
export const getManufacturer = (id) => C().makerById.get(id);
export const getBrand = (id) => C().brandById.get(id);
export const getCompany = (id) => getManufacturer(id) || getBrand(id);
export const joinedCount = () => [...state().manufacturers, ...state().brands].filter(c => c.joined).length;
export const isSeed = (id) => Boolean(getCompany(id) && !getCompany(id).joined);

const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const uniqueId = (name) => {
  const base = slug(name) || 'company';
  return getCompany(base) ? `${base}-${crypto.randomBytes(2).toString('hex')}` : base;
};
export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${crypto.randomBytes(2).toString('hex')}`;

export function addManufacturer(m) { const rec = { ...m, id: uniqueId(m.name), joined: new Date().toISOString() }; state().manufacturers.push(rec); state().accounts.push(account(rec, 'maker')); companiesChanged(); save(); return getManufacturer(rec.id); }
export function addBrand(b) { const rec = { ...b, id: uniqueId(b.name), joined: new Date().toISOString() }; state().brands.push(rec); state().accounts.push(account(rec, 'brand')); companiesChanged(); save(); return getBrand(rec.id); }
export function editCompany(id, patch) {
  const company = [...state().brands, ...state().manufacturers].find(record => record.id === id);
  if (!company) return null;
  Object.assign(company, patch, { id, updatedAt: new Date().toISOString() });
  companiesChanged(); save(); return getCompany(id);
}
export function setCertificateCheck(makerId, certName, check) {
  const m = getManufacturer(makerId); if (!m) return null;
  const certifications = m.certifications.map((c) => (c.name === certName ? { ...c, check } : c));
  return editCompany(makerId, { certifications });
}

// ---------- quote requests and quotes ----------
export const rfqs = () => state().rfqs;
export const getRfq = (id) => state().rfqs.find((r) => r.id === id);
export const quotesFor = (rfqId) => state().quotes.filter((q) => q.rfqId === rfqId);
export const quotesByMaker = (makerId) => state().quotes.filter((q) => q.makerId === makerId);
export function addRfq(r) { state().rfqs.push(r); save(); return r; }
export function updateRfq(id, patch) { const r = getRfq(id); if (r) Object.assign(r, patch); save(); return r; }
export function upsertQuote(q) {
  const i = state().quotes.findIndex((x) => x.id === q.id);
  if (i >= 0) state().quotes[i] = { ...state().quotes[i], ...q }; else state().quotes.push(q);
  save(); return state().quotes.find((x) => x.id === q.id);
}
export function recordQuoteReply(rfqId, makerId, terms) {
  const id = rfqId + ':' + makerId;
  const current = state().quotes.find(q => q.id === id);
  if (current?.status === 'declined' || current?.sampleRequestedAt) return null;
  if (current && Object.entries(terms).every(([key, value]) => current[key] === value))
    return { quote: current, changed: false };
  const update = { id, rfqId, makerId, ...terms, at: new Date().toISOString() };
  if (current?.status === 'quoted') {
    const { revisions = [], ...previous } = current;
    update.revisions = [...revisions, previous];
  }
  return { quote: upsertQuote(update), changed: true };
}

// ---------- notifications, email outbox, saved searches, documents, events ----------
export function notify(to, kind, title, body, link) {
  const n = { id: newId('n'), to, kind, title, body, link, at: new Date().toISOString(), read: false };
  state().notifications.push(n);
  const c = getCompany(to);
  if (c?.email) state().outbox.push({ id: newId('out'), to: c.email, name: c.contact, subject: title, body: `${body}\n\nOpen it on Meridian Loop: ${link}`, at: n.at });
  save(); return n;
}
export const notificationsFor = (id) => state().notifications.filter((n) => n.to === id).sort((a, b) => b.at.localeCompare(a.at));
export function markRead(id, ids) { for (const n of state().notifications) if (n.to === id && (!ids || ids.includes(n.id))) n.read = true; save(); }
export const outbox = () => [...state().outbox].reverse();

export const savedFor = (owner) => state().saved.filter((s) => s.owner === owner);
export const allSaved = () => state().saved;
export function addSaved(owner, query) { const s = { id: newId('s'), owner, query, at: new Date().toISOString() }; state().saved.push(s); save(); return s; }
export function removeSaved(owner, id) { state().saved = state().saved.filter((s) => !(s.owner === owner && s.id === id)); save(); }

export const docsFor = (owner) => state().docs.filter((d) => d.owner === owner).map(({ data, ...d }) => d);
export const getDoc = (id) => state().docs.find((d) => d.id === id);
export const documentLimitReached = () => state().docs.length >= MAX_DOCS;
export function addDoc(d) {
  const rec = { id: newId('doc'), at: new Date().toISOString(), ...d }; state().docs.push(rec); save();
  const { data, ...meta } = rec; return meta;
}
export function removeDoc(owner, id) { state().docs = state().docs.filter((d) => !(d.owner === owner && d.id === id)); save(); }

export function track(type, props = {}) { state().events.push({ id: newId('event'), type, at: new Date().toISOString(), ...props }); save(); }
export const events = () => state().events;
export const pilot = () => state().pilot;
export const products = () => state().products;
export const getProduct = slug => products().find(product => product.slug === slug);
export function updateProduct(slug, patch) {
  const product = getProduct(slug);
  Object.assign(product, patch);
  save();
}
export const getAccount = id => state().accounts.find(row => row.id === id);
export function setAccountLocale(id, locale) {
  getAccount(id).locale = locale;
  save();
}
export const getSession = id => state().sessions.find(row => row.id === id);
export function addSession(session) {
  const now = Date.now();
  state().sessions = state().sessions.filter(row => row.expiresAt > now);
  state().sessions.push(session);
  save();
}
export function removeSession(id) {
  if (!getSession(id)) return;
  state().sessions = state().sessions.filter(row => row.id !== id);
  save();
}
export const getDraft = owner => state().drafts.find(draft => draft.owner === owner);
export function putDraft(owner, draft) {
  state().drafts = state().drafts.filter(row => row.owner !== owner);
  const record = { ...draft, id: owner, owner, revision: crypto.randomUUID() };
  state().drafts.push(record);
  save();
  return record;
}
export const bookmarkedCompanies = owner => state().bookmarks.filter(row => row.owner === owner).map(row => row.companyId);
export function setBookmark(owner, companyId, saved) {
  const id = JSON.stringify([owner, companyId]);
  const exists = state().bookmarks.some(row => row.id === id);
  if (exists === saved) return;
  if (saved) state().bookmarks.push({ id, owner, companyId });
  else state().bookmarks = state().bookmarks.filter(row => row.id !== id);
  save();
}

export async function resetState() { requests.getStore().data = initialState(); companiesChanged(); await save(); }
