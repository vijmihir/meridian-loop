import { z } from 'zod';
const text = max => z.string().trim().min(1).max(max);
export const submissionSchema = z.object({
  name: text(80), siteId: text(120), scope: text(180), issuer: text(100),
  validUntil: z.iso.date()
}).strict();
export const reviewSchema = z.object({
  makerId: text(100), siteId: text(120), name: text(80),
  decision: z.enum(['approve', 'request-changes', 'reject']),
  revision: z.number().int().min(0), note: z.string().trim().max(300).default(''),
}).strict().refine(r => r.decision === 'approve' || !!r.note, {message:'Add a reason for this decision.'});
export const evidenceLabels = {
  checked: 'Checked in demo', checking: 'Awaiting review', 'changes-requested': 'Changes requested',
  rejected: 'Rejected', given: 'Factory declaration', 'not-found': 'Sample record missing', expired: 'Expired'
};
