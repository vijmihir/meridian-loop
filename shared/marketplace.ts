import type { z } from 'zod';
import type { sourcingSchema, scoreFactory } from './sourcing.js';
export type Requirements = z.infer<typeof sourcingSchema>;
export type Match = ReturnType<typeof scoreFactory>;
export type Quote = {
  id: string; makerId: string; status: string; at: string; unitPrice?: number; moq?: number;
  leadTimeDays?: number; sampleCost?: number; sampleDays?: number; incoterm?: string;
  note?: string; sampleRequestedAt?: string; validUntil?: string; simulated?: boolean; revisions?: Quote[];
};
export type Rfq = {
  id: string; title: string; detail: string; status: string; quantity: number; target: string;
  makerIds: string[]; createdAt: string; deadline?: string; requirements?: Requirements;
  counts: { invited: number; quoted: number; declined: number; waiting: number };
  brand: { id: string; name: string }; myQuote?: Quote;
  awardedTo?: string | null; materials?: string[]; certifications?: string[];
};
export type RfqDetail = Rfq & { makers: { id: string; name: string }[]; quotes: Quote[] };
