import { api } from '../../shared/http';
import type { FactoryRecord, Invitation } from './types';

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
