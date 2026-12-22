import { z } from 'zod';
import { parseConstraints } from '../server/rag.js';
import { certState } from '../data/enrich.js';

const numeric = (max) => z.number().positive().max(max).nullable();
export const fields = ['product', 'quantity', 'material', 'price', 'days', 'destination', 'certifications'];
export const sourcingSchema = z.object({
  product: z.string().trim().min(1).max(80), quantity: z.number().int().positive().max(1e7).nullable(),
  material: z.string().trim().max(100), price: numeric(1e5), days: numeric(730),
  destination: z.string().trim().max(80), certifications: z.array(z.string().trim().min(1).max(80)).max(8),
  must: z.array(z.enum(fields)).max(7),
}).superRefine((r, ctx) => {
  for (const key of r.must) if (!r[key] || (Array.isArray(r[key]) && !r[key].length))
    ctx.addIssue({ code: 'custom', path: [key], message: 'Enter a value for this must-have.' });
});

const tee = /\b(?:t[ -]?shirts?|tees?)\b/i;
export function extractBrief(text) {
  const c = parseConstraints(text);
  const product = tee.test(text) ? 'T-shirts' : text.match(/\b(dresses|shirts|hoodies|trousers|sweaters|yarn|fabric|towels|bedding)\b/i)?.[1] || '';
  const quantity = text.match(/\b(\d[\d,]*)\s+(?:(?:organic|recycled|cotton|printed|linen|hemp|jersey|plain)\s+)*(?:t[ -]?shirts?|tees?|units|pieces|dresses|shirts|hoodies|trousers)\b/i);
  const r = { product, quantity: quantity ? Number(quantity[1].replaceAll(',', '')) : null,
    material: text.match(/\b(?:organic cotton|recycled cotton|recycled polyester|cotton|linen|hemp|silk|polyester)\b/i)?.[0].toLowerCase() || '',
    price: c.maxPrice, days: c.maxLeadDays, certifications: c.certifications,
    destination: text.match(/\b(?:to|destination[: ])\s*(Hong Kong|Singapore|India|Vietnam|Japan|United Kingdom|United States|Australia)\b/i)?.[1] || '', must: [] };
  r.must = fields.filter(k => Array.isArray(r[k]) ? r[k].length : r[k]);
  return r;
}

// Points are earned only by facts on the current factory record. Unknowns earn zero.
export function scoreFactory(r, m) {
  const parts = [];
  const check = (field, label, fact, pass, weight) => parts.push({ field, label, fact, pass, weight, points: pass ? weight : 0 });
  const hasProduct = tee.test(r.product) ? tee.test(m.makes) && m.priceRange?.unit === 'piece' : m.makes.toLowerCase().includes(r.product.toLowerCase());
  check('product', 'Product capability', m.makes, hasProduct, 25);
  if (r.material) check('material','Material',m.materials.join(', '),m.materials.some(v=>v.toLowerCase().includes(r.material.toLowerCase())),15);
  if (r.quantity) check('quantity','Run size', 'MOQ ' + m.moq + ' · monthly capacity ' + m.capacityPerMonth, m.moq <= r.quantity && m.capacityPerMonth >= r.quantity,15);
  if (r.price) check('price','Unit price', m.priceRange ? 'US$' + m.priceRange.to.toFixed(2) + ' per ' + m.priceRange.unit + ' (upper estimate)' : 'No price on file',
    m.priceRange?.unit === 'piece' && m.priceRange.currency === 'US$' && m.priceRange.to < r.price,15);
  if (r.days) check('days','Delivery estimate',m.leadTimeDays + ' production days · ' + (m.transitDays ?? 'unknown') + ' transit days',
    Number.isFinite(m.transitDays) && m.leadTimeDays + m.transitDays <= r.days,15);
  if (r.destination) check('destination','Export markets',(m.destinations || []).join(', ') || 'No markets on file', (m.destinations || []).some(d=>d.toLowerCase()===r.destination.toLowerCase()),10);
  for (const name of r.certifications) {
    const records = m.certifications.filter(c => c.name.toLowerCase().includes(name.toLowerCase()));
    const scoped = records.filter(c => c.scope && m.sites?.some(site => site.id === c.siteId));
    const cert = scoped.find(c => certState(c) === 'checked') || scoped[0];
    const fact = cert
      ? cert.scope + ' · ' + certState(cert) + ' in demo'
      : records.length ? 'Site or certificate scope is missing' : 'No certificate on file';
    check('certifications', name, fact, !!cert && certState(cert) === 'checked', 10);
  }
  const evidence = m.certifications.filter(c=>c.siteId);
  check('evidence','Site evidence',evidence.filter(c=>certState(c)==='checked').length + ' of ' + evidence.length + ' site certificates checked in demo',
    evidence.length > 0 && evidence.every(c=>certState(c)==='checked'),10);
  // Partial evidence earns proportional points. It never satisfies a missing mandatory certificate.
  if (evidence.length) parts.at(-1).points = 10 * evidence.filter(c=>certState(c)==='checked').length / evidence.length;
  check('sample','Sample turnaround',m.sampleDays + ' days', m.sampleDays > 0 && m.sampleDays <= 10,5);
  const total = parts.reduce((n,p)=>n+p.weight,0);
  const score = Math.round(100 * parts.reduce((n,p)=>n+p.points,0) / total);
  return { id:m.id, name:m.name, city:m.city, country:m.country, score, parts, gaps:parts.filter(p=>!p.pass).map(p=>p.label + ' · ' + p.fact),
    eligible:parts.every(p=>p.pass || (!r.must.includes(p.field) && p.field !== 'product')),
    meetsAll:parts.filter(p=>fields.includes(p.field)).every(p=>p.pass), moq:m.moq, sampleDays:m.sampleDays, leadTimeDays:m.leadTimeDays };
}
export const matchFactories = (r, factories) => factories.map(m=>scoreFactory(r,m)).filter(m=>m.eligible).sort((a,b)=>b.score-a.score || a.id.localeCompare(b.id));
