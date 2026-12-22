import { manufacturers, brands } from '../../data/seed.js';
import { moreManufacturers, moreBrands } from '../../data/seed-more.js';
import { scenarioManufacturers, scenarioBrands, seedActivity } from '../../data/scenarios.js';
import { demoBrand, investorFactories, investorProfile } from '../../data/investor.js';
import { seedProducts } from '../../data/products.js';

export const TEAM = { id: 'team', role: 'team', name: 'Meridian Loop team' };
const makers = [...manufacturers, ...moreManufacturers, ...scenarioManufacturers, ...investorFactories].map(investorProfile);
const labels = [...brands, ...moreBrands, ...scenarioBrands, demoBrand];

function catalogue(seeds, joined, edits) {
  const records = new Map(seeds.map(record => [record.id, record]));
  for (const record of joined) records.set(record.id, record);
  return [...records.values()].map(record => {
    const patch = edits[record.id];
    if (!patch) return { ...record };
    const result = { ...record, ...patch, id: record.id };
    if (record.sites?.length && patch.certifications) {
      result.certifications = patch.certifications.map(c => ({
        ...record.certifications.find(seed => seed.name === c.name && (!c.siteId || seed.siteId === c.siteId)),
        ...c,
      }));
      for (const c of record.certifications) {
        if (!result.certifications.some(item => item.name === c.name && item.siteId === c.siteId))
          result.certifications.push(c);
      }
    }
    return result;
  });
}

// Used only on initialization or when importing the original JSON representation.
export function initialState(legacy) {
  if (legacy?.materialized) return legacy;
  const seed = seedActivity();
  const prior = legacy ?? {};
  const brands = catalogue(labels, prior.brands ?? [], prior.edits ?? {});
  const manufacturers = catalogue(makers, prior.manufacturers ?? [], prior.edits ?? {});
  const products = seedProducts.map(record => ({ ...record, ...prior.productEdits?.[record.slug] }));
  return {
    materialized: true, brands, manufacturers, products,
    accounts: [TEAM, ...brands.map(record => account(record, 'brand')), ...manufacturers.map(record => account(record, 'maker'))],
    sessions: [], drafts: [], bookmarks: [], docs: prior.docs ?? [],
    outbox: (prior.outbox ?? []).map((record, i) => ({ ...record, id: record.id || 'legacy-outbox-' + i })),
    events: (prior.events ?? []).map((record, i) => ({ ...record, id: record.id || 'legacy-event-' + i })),
    rfqs: prior.rfqs ?? seed.rfqs, quotes: prior.quotes ?? seed.quotes, notifications: prior.notifications ?? seed.notifications,
    saved: prior.saved ?? seed.saved, pilot: prior.pilot ?? seed.pilot,
  };
}

export const account = (company, role) => ({ id: company.id, companyId: company.id, role });
