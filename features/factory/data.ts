import { api } from '../../shared/http';
import { certState } from '../../data/enrich';
import type { Certificate, EvidenceStatus, FactoryRecord, Invitation } from './types';

export const getMe = () => api<{ company: FactoryRecord }>('/me');
export const requestPath = (id: string, area: 'requests' | 'quotes' = 'requests') => `/factory/${area}/${encodeURIComponent(id)}`;

// Where an invitation stands for this factory, and whether the next move is the factory's.
export function stage(r: Invitation): { label: string; todo: boolean } {
  const quote = r.myQuote;
  if (quote?.status === 'declined') return { label: 'Declined', todo: false };
  if (r.status === 'awarded') return { label: r.awardedTo === quote?.makerId ? 'Your quotation was chosen' : 'The brand chose another quotation', todo: false };
  if (r.status !== 'open') return { label: 'Request closed', todo: false };
  if (quote?.status === 'requested') return { label: 'Reply to the invitation', todo: true };
  if (quote?.status === 'accepted') return { label: 'Send your quotation', todo: true };
  if (quote?.status === 'clarification') return { label: 'Waiting for the brand’s answer', todo: false };
  if (quote?.sampleRequestedAt) return { label: 'Send the requested sample', todo: true };
  return { label: 'Waiting for the brand', todo: false };
}

// Invitations that need the factory first, then the earliest reply-by date, then the newest.
export function byUrgency(a: Invitation, b: Invitation) {
  return Number(stage(b).todo) - Number(stage(a).todo)
    || (a.deadline || '9999').localeCompare(b.deadline || '9999')
    || b.createdAt.localeCompare(a.createdAt);
}

export const certificateState = (c: Certificate) => certState(c) as EvidenceStatus;
const daysUntil = (date: string) => Math.ceil((Date.parse(date) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5);

// Certificates that have expired or expire within 90 days, soonest first.
export function certificatesToRenew(factory: FactoryRecord) {
  return factory.certifications.flatMap(c => {
    const days = c.validUntil ? daysUntil(c.validUntil) : Infinity;
    return c.validUntil && days <= 90 ? [{ certificate: c, expires: c.validUntil, days, site: factory.sites?.find(s => s.id === c.siteId)?.name ?? 'Whole factory' }] : [];
  }).sort((a, b) => a.days - b.days);
}

// What brands need before a factory page reads as complete. Each item links to where it is fixed.
export function profileChecklist(factory: FactoryRecord) {
  const states = factory.certifications.map(certificateState);
  return [
    { label: 'Describe the factory', done: factory.about.trim().length >= 40, href: '/factory/profile' },
    { label: 'List the products you make', done: !!factory.makes.trim(), href: '/factory/profile' },
    { label: 'List your materials', done: factory.materials.length > 0, href: '/factory/profile' },
    { label: 'List your processes', done: factory.processes.length > 0, href: '/factory/profile' },
    { label: 'Choose the trade terms you offer', done: factory.incoterms.length > 0, href: '/factory/profile' },
    { label: 'Add the languages you work in', done: factory.languages.length > 0, href: '/factory/profile' },
    { label: 'Record a production site', done: !!factory.sites?.length, href: '/factory/sites' },
    { label: 'Have a certificate checked', done: states.includes('checked'), href: '/factory/certificates' },
    { label: 'Replace expired certificates', done: !states.includes('expired'), href: '/factory/certificates' },
  ];
}
