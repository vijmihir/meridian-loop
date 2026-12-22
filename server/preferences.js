import { z } from 'zod';
import { need } from './auth.js';
import * as store from './store.js';
import { sourcingSchema } from '../shared/sourcing.js';

const companyId = z.string().trim().min(1).max(100);
const draftSchema = z.object({
  text: z.string().trim().min(1).max(1500),
  requirements: sourcingSchema,
  selected: z.array(companyId).max(55),
  submissionId: z.uuid(),
  revision: z.uuid().nullable(),
});

function bookmarks(owner) {
  return store.bookmarkedCompanies(owner).map(id => {
    const company = store.getCompany(id);
    return { id, name: company.name, type: store.getAccount(id).role, place: [company.city, company.country].filter(Boolean).join(', ') };
  });
}

export function mountPreferences(app) {
  app.get('/api/me/sourcing-draft', need('brand'), (req,res) => res.json(store.getDraft(req.user.id) ?? null));
  app.put('/api/me/sourcing-draft', need('brand'), (req,res) => {
    const parsed = draftSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Review the draft requirements and shortlist.' });
    const { revision, ...data } = parsed.data;
    const existing = store.getDraft(req.user.id);
    if ((existing?.revision ?? null) !== revision)
      return res.status(409).json({ error: 'This draft changed in another session. Reload and try again.' });
    if (data.selected.some(id => !store.getManufacturer(id)))
      return res.status(400).json({ error: 'A selected factory is unavailable.' });
    res.json(store.putDraft(req.user.id, { ...data, selected: [...new Set(data.selected)] }));
  });
  app.get('/api/me/bookmarks', need('brand','maker'), (req,res) => res.json(bookmarks(req.user.id)));
  app.put('/api/me/bookmarks/:id', need('brand','maker'), (req,res) => {
    const id = req.params.id;
    if (!store.getCompany(id)) return res.status(404).json({ error: 'Company not found.' });
    if (typeof req.body?.saved !== 'boolean') return res.status(400).json({ error: 'Specify whether the company is saved.' });
    store.setBookmark(req.user.id, id, req.body.saved);
    res.json(bookmarks(req.user.id));
  });
}
