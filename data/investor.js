// Fictional trade terms for the investor walkthrough. Names and ids remain stable across resets.
export const demoBrand = {
  id: 'harbour-thread', name: 'Harbour Thread', country: 'Hong Kong', city: 'Hong Kong', founded: 2022,
  sells: 'Everyday cotton essentials', about: 'A Kowloon studio making a small wardrobe for warm, humid days.',
  values: ['material traceability', 'small batches'], needs: [], contact: 'Ada Lee', email: 'ada@harbour-thread.example',
};

const factory = (id, name, city, country, moq, leadTimeDays, price, sampleDays) => ({
  id, name, city, country, moq, leadTimeDays, sampleDays, founded: 2014,
  makes: 'Cotton T-shirts and jersey basics', materials: ['organic cotton', 'cotton jersey'],
  processes: ['cutting', 'sewing', 'finishing'], about: 'A specialist jersey workshop producing small runs of finished garments.',
  contact: 'Sampling desk', email: 'samples@' + id + '.example', certifications: [],
  priceRange: { from: price, to: price, unit: 'piece', currency: 'US$' }, capacityPerMonth: 6000,
});
export const investorFactories = [
  factory('hue-jersey-works', 'Hue Jersey Works', 'Hue', 'Vietnam', 400, 41, 7.75, 9),
  factory('coimbatore-knit-house', 'Coimbatore Knit House', 'Coimbatore', 'India', 500, 49, 7.90, 12),
];

export const scenarioIds = ['kaveri-organic-knits', ...investorFactories.map(f => f.id)];
export function investorProfile(m) {
  if (!scenarioIds.includes(m.id)) return m;
  const siteId = m.id + '-works';
  const certificates = m.certifications.map(c => ({ ...c, siteId, scope: 'Garment manufacturing' }));
  if (m.id === scenarioIds[0]) certificates.push({
    name: 'Dye-house assessment', issuer: 'Meridian sample registry', validUntil: '2028-12-31',
    siteId, scope: 'Dyeing at the Tiruppur works', check: { status: 'checking' }
  });
  return { ...m, sites: [{ id: siteId, name: m.city + ' works', processes: m.processes }],
    destinations: ['Hong Kong', 'Singapore'], transitDays: m.country === 'India' ? 10 : 7,
    ...(m.id === scenarioIds[0] ? { priceRange: { from: 7.60, to: 7.60, currency: 'US$', unit: 'piece' } } : {}),
    certifications: certificates };
}
