// Everything the five-stage story shows is read from the same seeded records and the same rules the product runs on:
// the brief parser and scoring in shared/sourcing.js, the seeded RFQ and quotes, and the product claim rules in shared/claims.js.
// Nothing here is typed by hand except the example sentence and the sketch.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { initialState } from '../../server/database/state.js';
import { certState, enrichMaker } from '../../data/enrich.js';
import { enrichProduct } from '../../data/shop.js';
import { extractBrief, scoreFactory } from '../../shared/sourcing.js';
import { productClaims } from '../../shared/claims.js';
import { coords } from './places';

export const BRIEF = 'I need 500 organic cotton T-shirts, under US$8 per unit, within 10 weeks, GOTS certified.';

type Part = { field: string; label: string; fact: string; pass: boolean; weight: number; points: number };
type Scored = { id: string; name: string; city: string; country: string; score: number; parts: Part[]; eligible: boolean; moq: number; leadTimeDays: number };
type Cert = { name: string; issuer: string; validUntil: string; siteId?: string; scope?: string; check?: { status: string; on?: string; register?: string } };
type Maker = { id: string; name: string; city: string; country: string; moq: number; certifications: Cert[]; sites?: { id: string; name: string }[] };

const state = initialState() as unknown as {
  manufacturers: Maker[]; brands: { id: string; name: string; country: string }[];
  rfqs: { id: string; brandId: string; title: string; detail: string; quantity: number; target: string; certifications: string[]; makerIds: string[]; status: string }[];
  quotes: { rfqId: string; makerId: string; status: string; unitPrice?: number; moq?: number; leadTimeDays?: number; sampleCost?: number; sampleDays?: number; incoterm?: string; note?: string }[];
  products: { slug: string; name: string; brandId: string; material: string; image: string; imageAlt: string; price: number; currency: string; evidenceRefs: { makerId: string; siteId: string; name: string }[] }[];
};
const makers = state.manufacturers.map(enrichMaker) as unknown as (Maker & Record<string, never>)[];
const requirements = extractBrief(BRIEF);
const scored = makers.map(m => scoreFactory(requirements, m)) as Scored[];

// Mandatory checks in the order the rules list them. Eligibility is decided here, before any ranking.
const order = ['product', 'material', 'quantity', 'price', 'days', 'certifications'];
const names: Record<string, string> = { product: 'Makes the garment', material: 'Works in the fibre', quantity: 'Fits the run size', price: 'Within the price', days: 'Delivers in time', certifications: 'Holds the certificate' };
const must = order.filter(f => (requirements.must as string[]).includes(f));
const failedAt = (s: Scored) => must.findIndex(f => s.parts.some(p => p.field === f && !p.pass));
const funnel = must.map((field, i) => ({ field, label: names[field], left: scored.filter(s => { const k = failedAt(s); return k === -1 || k > i; }).length }));
const ranked = scored.filter(s => s.eligible).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

// Makers that cleared every must-have but the last one: shown to prove they are held back, with the line of their record that says why.
const lastIndex = must.length - 1;
const held = scored.filter(s => failedAt(s) === lastIndex).sort((a, b) => b.score - a.score).slice(0, 2)
  .map(s => ({ id: s.id, name: s.name, why: s.parts.find(p => p.field === must[lastIndex] && !p.pass)?.fact ?? '' }));

// The map: land and the maker cities, projected here so the browser receives plain paths.
const W = 760, H = 600;
const world = JSON.parse(readFileSync(join(process.cwd(), 'node_modules/world-atlas/countries-110m.json'), 'utf8'));
const land = feature(world, world.objects.land);
const box = { type: 'MultiPoint', coordinates: [[66, 37], [128, -9]] };
const projection = geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], box).clipExtent([[0, 0], [W, H]]);
const mapPath = (geoPath(projection).digits?.(1) ?? geoPath(projection))(land) as string;
const dots = makers.flatMap(m => {
  const at = coords[m.city]; const p = at && projection([at[1], at[0]]);
  if (!p || p[0] < 0 || p[0] > W || p[1] < 0 || p[1] > H) return [];
  const s = scored.find(x => x.id === m.id)!;
  return [{ id: m.id, x: Math.round(p[0] * 10) / 10, y: Math.round(p[1] * 10) / 10, out: failedAt(s), name: m.name, city: m.city, country: m.country }];
});

// Stage three: the seeded request and the replies the same store holds for it.
const rfq = state.rfqs.find(r => r.id === 'rfq-1001')!;
const brandOf = (id: string) => state.brands.find(b => b.id === id)!;
const makerOf = (id: string) => makers.find(m => m.id === id)!;
const replies = rfq.makerIds.map(id => {
  const q = state.quotes.find(x => x.rfqId === rfq.id && x.makerId === id);
  const m = makerOf(id);
  return { id, name: m.name, city: m.city, country: m.country, status: q?.status ?? 'requested', unitPrice: q?.unitPrice, moq: q?.moq, leadTimeDays: q?.leadTimeDays, sampleCost: q?.sampleCost, sampleDays: q?.sampleDays, incoterm: q?.incoterm };
});

// Stage four and five: one real product and the papers linked to it, read the way the shop reads them.
const product = state.products.find(p => p.slug === 'harbour-crew')!;
const details = enrichProduct(product as never) as { fibre: string | null };
const papers = product.evidenceRefs.map(ref => {
  const maker = makerOf(ref.makerId);
  const site = maker.sites?.find(s => s.id === ref.siteId);
  const c = site && maker.certifications.find(x => x.siteId === ref.siteId && x.name === ref.name);
  return { ...ref, factoryName: maker.name, siteName: site?.name, scope: c?.scope ?? 'Scope unavailable', issuer: c?.issuer ?? '', status: c ? certState(c) as string : 'missing', checkedOn: c?.check?.on ?? null, validUntil: c?.validUntil ?? null, register: c?.check?.register ?? null };
});
const country = makerOf(product.evidenceRefs[0].makerId).country;
const claims = productClaims({ ...product, ...details }, papers, country) as { id: string; text: string; status: string; on: string | null; detail: string }[];
// Other certificates on the same site, so the review stage can show every status the rules produce.
const site = makerOf(product.evidenceRefs[0].makerId);
const otherPapers = site.certifications.filter(c => c.siteId === product.evidenceRefs[0].siteId && !product.evidenceRefs.some(r => r.name === c.name))
  .map(c => ({ name: c.name, issuer: c.issuer, status: certState(c) as string, validUntil: c.validUntil, scope: c.scope ?? '' }));

export const journey = {
  requirements, funnel, held, lastLabel: names[must[lastIndex]], map: { w: W, h: H, path: mapPath, dots },
  total: scored.length, ranked: ranked.slice(0, 3).map(r => ({ id: r.id, name: r.name, city: r.city, country: r.country, score: r.score, moq: r.moq, leadTimeDays: r.leadTimeDays, passed: r.parts.filter(p => p.pass).length, checks: r.parts.length })),
  rfq: { id: rfq.id, title: rfq.title, brand: brandOf(rfq.brandId).name, quantity: rfq.quantity, target: rfq.target, certifications: rfq.certifications, replies },
  product: { slug: product.slug, name: product.name, brand: brandOf(product.brandId).name, material: product.material, image: product.image, alt: product.imageAlt, price: product.price, country, factory: papers[0]?.factoryName ?? '', site: papers[0]?.siteName ?? '', fibre: details.fibre },
  papers, otherPapers, claims,
};
export type Journey = typeof journey;
