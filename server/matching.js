import { need } from './auth.js';
import { getManufacturers } from './store.js';
import { z } from 'zod';
import { extractBrief, matchFactories, sourcingSchema } from '../shared/sourcing.js';

export function mountMatching(app) {
  app.post('/api/matching/extract', need('brand'), (req, res) => {
    const parsed = z.string().trim().min(1).max(1500).safeParse(req.body?.text);
    if (!parsed.success) return res.status(400).json({ error: 'Enter a brief of up to 1,500 characters.' });
    res.json(extractBrief(parsed.data));
  });
  app.post('/api/matching/results', need('brand'), (req, res) => {
    const parsed = sourcingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    res.json(matchFactories(parsed.data, getManufacturers()));
  });
}
