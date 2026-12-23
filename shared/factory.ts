// Production facts about a factory, worded as brands read them. Used by the brand's factory view and the factory's own page.
export type ProductionTerms = {
  makes: string; materials: string[]; processes: string[];
  capacityPerMonth: number; moq: number; leadTimeDays: number; sampleDays: number;
};
const units = (n: number) => n.toLocaleString('en-GB') + ' units';

export const capabilityFacts = (f: ProductionTerms): [string, string][] => [
  ['Products', f.makes],
  ['Materials', f.materials.join(', ')],
  ['Processes', f.processes.join(', ')],
];
export const termFacts = (f: ProductionTerms): [string, string][] => [
  ['Monthly capacity', units(f.capacityPerMonth)],
  ['Minimum order', units(f.moq)],
  ['Production', f.leadTimeDays + ' days'],
  ['Sampling', f.sampleDays + ' days'],
];
