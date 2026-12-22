// Counts for the public pages. They come from the records that seed the marketplace, so the words never drift from the data.
import { initialState } from '../../server/database/state.js';

type Row = { name: string; note?: string; value: string };
type Records = { manufacturers: { country: string; moq: number; certifications: { name: string }[] }[]; brands: { needs?: unknown[] }[] };
const { manufacturers, brands } = initialState() as Records;
const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const word = (n: number) => words[n] ?? String(n);
const Word = (n: number) => word(n).replace(/^./, c => c.toUpperCase());
const listed = (names: string[]) => names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names.at(-1);

const tally = new Map<string, number>();
for (const m of manufacturers) tally.set(m.country, (tally.get(m.country) ?? 0) + 1);
const countries = [...tally].sort((a, b) => b[1] - a[1]);

// Four countries by name, then the ones that share the next count, then the rest in one line.
function byCountry(): Row[] {
  const rows: Row[] = countries.slice(0, 4).map(([name, n]) => ({ name, value: String(n) }));
  const after = countries.slice(4), same = after.filter(([, n]) => n === after[0][1]), rest = after.slice(same.length);
  if (same.length) rows.push({ name: listed(same.map(([name]) => name)), value: same[0][1] + (same.length > 1 ? ' each' : '') });
  if (rest.length) {
    const names = rest.map(([name]) => name).sort();
    rows.push({ name: rest.length > 2 ? Word(rest.length) + ' more, from ' + names[0] + ' to ' + names.at(-1) : listed(names), value: String(rest.reduce((sum, [, n]) => sum + n, 0)) });
  }
  return rows;
}

const schemes: [string, string][] = [
  ['GOTS', 'Organic fibre, from spinning to the garment'],
  ['GRS', 'Recycled content, traced through the chain'],
  ['OEKO-TEX Standard 100', 'Finished cloth tested for harmful substances'],
  ['WFTO Fair Trade', 'Fair pay and conditions for the weavers'],
  ['bluesign', 'Chemicals managed in production'],
  ['WRAP', 'Social compliance audit for factories'],
  ['SA8000', 'Working hours and overtime, audited'],
  ['ZDHC', 'Limits on chemicals in wastewater'],
  ['RCS', 'Recycled content, without the GRS social rules'],
  ['OCS', 'Organic content in the finished product'],
  ['Fair Trade USA', 'A premium paid to garment workers'],
];
// "WRAP Gold" and "ZDHC Level 3" count towards their scheme.
const isScheme = (held: string, scheme: string) => held === scheme || held.startsWith(scheme + ' ');
function byCertificate(): Row[] {
  const rows = schemes.map(([name, note]) => ({ name, note, n: manufacturers.filter(m => m.certifications.some(c => isScheme(c.name, name))).length }))
    .sort((a, b) => b.n - a.n).map(({ name, note, n }) => ({ name, note, value: n + ' makers' }));
  const others = manufacturers.flatMap(m => m.certifications.map(c => c.name)).filter(held => !schemes.some(([name]) => isScheme(held, name)));
  return [...rows, { name: new Set(others).size + ' more schemes', note: 'FSC, RWS, SMETA, Higg FEM and others', value: others.length + ' certificates' }];
}

const runs = manufacturers.map(m => m.moq);
const needs = brands.map(b => (b.needs ?? []).length);
export const figures = {
  makers: manufacturers.length, brands: brands.length, countries: countries.length,
  smallestRun: Math.min(...runs).toLocaleString('en'), largestRun: Math.max(...runs).toLocaleString('en'),
  brandsAsking: needs.filter(Boolean).length, requests: needs.reduce((sum, n) => sum + n, 0),
  byCountry: byCountry(), byCertificate: byCertificate(),
};
