import type { evidenceLabels } from '../../shared/evidence';
export type EvidenceStatus = keyof typeof evidenceLabels;
type Check = {status: EvidenceStatus; on?: string; by?: string; note?: string};
export interface Certificate {
  siteId?: string; name: string; scope?: string; issuer: string; validUntil?: string;
  check?: Check; history?: {check?: Check; issuer: string; validUntil?: string}[];
}
export type Site = {id: string; name: string; processes: string[]};
export interface FactoryRecord {
  id: string; name: string; city: string; country: string; about: string; makes: string; materials: string[];
  processes: string[]; moq: number; capacityPerMonth: number; leadTimeDays: number; sampleDays: number; sampleCost: number;
  priceRange: {from: number; to: number; unit: string}; incoterms: string[]; sites?: Site[];
  certifications: Certificate[]; languages: string[]; destinations?: string[]; founded?: number;
  traceability?: {stage: string; level: string}[];
}
export type { Rfq as Invitation } from '../../shared/marketplace';
export interface QueueEntry extends Certificate {
  makerId: string; makerName: string; siteId: string; siteName: string; revision: number; status: EvidenceStatus;
}
