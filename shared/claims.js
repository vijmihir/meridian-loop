import { z } from 'zod';

// The four states a shopper can see beside a statement.
export const claimLabels = { checked: 'Checked', checking: 'Being checked', brand: 'Brand says so', missing: 'Missing' };

const latest = rows => rows.map(e => e.checkedOn).filter(Boolean).sort().at(-1) || null;

// Turns a product and its live evidence into plain statements. An organic claim needs every linked paper checked.
export function productClaims(product, evidence, country) {
  const checked = evidence.filter(e => e.status === 'checked');
  const making = evidence.filter(e => /manufactur|sew|garment/i.test(e.scope));
  const made = making.find(e => e.status === 'checked');
  const claims = [];
  if (made) claims.push({ id: 'made', text: 'Made in ' + country, status: 'checked', on: made.checkedOn, detail: made.factoryName + ', ' + made.siteName });
  else if (making.some(e => e.status === 'checking')) claims.push({ id: 'made', text: 'Where it is made', status: 'checking', on: null, detail: 'We are still checking the factory’s paper.' });
  else claims.push({ id: 'made', text: 'Where it is made', status: 'missing', on: null, detail: evidence.length ? 'No current paper confirms the factory.' : 'The brand has not linked a factory yet.' });
  if (product.fibre) claims.push({ id: 'fibre', text: product.fibre, status: 'brand', on: null, detail: 'From the brand. We have not tested the cloth.' });
  if (/\borganic\b/i.test(product.material)) {
    const all = evidence.length > 0 && checked.length === evidence.length;
    const open = evidence.find(e => e.status !== 'checked');
    claims.push(all
      ? { id: 'organic', text: 'Organic cotton', status: 'checked', on: latest(checked), detail: 'All ' + evidence.length + ' linked papers are checked.' }
      : { id: 'organic', text: 'Organic', status: open?.status === 'checking' ? 'checking' : 'missing', on: null,
          detail: open ? 'We will not show this until “' + open.name + '” is checked.' : 'We will not show this without papers.' });
  }
  return claims;
}
// A brand's own line is shown as its word. One that says organic or certified waits until papers prove it.
export const ownWords = text => /\borganic|certif/i.test(text || '') ? '' : text || '';
const swap = text => text.replace(/\ban organic\b/gi, 'a').replace(/\borganic\s+/gi, '').replace(/^./, c => c.toUpperCase());
// Shopper copy leaves the word out until the claim is checked.
export function shopperText(product, claims) {
  const hide = claims.some(c => c.id === 'organic' && c.status !== 'checked');
  return { material: hide ? swap(product.material) : product.material, description: hide ? swap(product.description) : product.description };
}

export const bulkSchema = z.object({
  business: z.string().trim().min(2).max(80), email: z.email().max(120),
  quantity: z.number().int().min(20).max(100000), size: z.string().trim().max(20).default(''),
  note: z.string().trim().max(400).default(''),
}).strict();
