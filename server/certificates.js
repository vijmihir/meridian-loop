import { need } from './auth.js';
import * as store from './store.js';
import { certState } from '../data/enrich.js';
import { reviewSchema, submissionSchema } from '../shared/evidence.js';

const changes = { approve:'checked', 'request-changes':'changes-requested', reject:'rejected' };
function history(certificate) {
  if (!certificate) return [];
  const { history: previous = [], ...snapshot } = certificate;
  return [...previous, snapshot];
}
function queue() {
  return store.getManufacturers().flatMap(m => m.certifications.filter(c => c.siteId).map(c => ({
    ...c, makerId: m.id, makerName: m.name, siteName: m.sites?.find(s => s.id === c.siteId)?.name || c.siteId,
    status: certState(c), revision: c.history?.length || 0
  }))).sort((a,b) => Number(b.status === 'checking') - Number(a.status === 'checking') || a.name.localeCompare(b.name));
}
export function mountCertificates(app) {
  app.get('/api/staff/certificates', need('team'), (_req,res) => res.json(queue()));
  app.post('/api/me/certificates', need('maker'), async (req,res) => {
    const parsed = submissionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({error:'Enter a name, site, issuer, scope and valid expiry date.'});
    const m = store.getManufacturer(req.user.id), input = parsed.data;
    if (!m.sites?.some(s => s.id === input.siteId)) return res.status(400).json({error:'Choose one of your registered sites.'});
    const prior = m.certifications.find(c => c.siteId === input.siteId && c.name.toLowerCase() === input.name.toLowerCase());
    if (prior && prior.check?.status !== 'changes-requested') return res.status(409).json({error:'A certificate with this name is already on file for this site.'});
    const certificate = {...input, name: prior?.name ?? input.name, history: history(prior), check: {status:'checking', on:new Date().toISOString().slice(0,10)}};
    store.editCompany(m.id, {certifications: [...m.certifications.filter(c => c !== prior), certificate]});
    await store.flush();
    res.status(201).json(certificate);
  });
  app.post('/api/staff/certificates/review', need('team'), async (req,res) => {
    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({error: parsed.error.issues[0].message});
    const { makerId, siteId, name, revision, decision, note } = parsed.data;
    const m = store.getManufacturer(makerId), c = m?.certifications.find(c => c.siteId === siteId && c.name === name);
    if (!c) return res.status(404).json({error:'Certificate not found.'});
    if ((c.history?.length || 0) !== revision) return res.status(409).json({error:'The certificate changed. Refresh the queue before reviewing.'});
    if (decision === 'approve' && certState(c) === 'expired') return res.status(409).json({error:'An expired certificate needs a replacement.'});
    const check = {status:changes[decision], on:new Date().toISOString().slice(0,10), by:req.user.id, note, register:'Meridian demo review'};
    const certificate = {...c, check, history: history(c)};
    store.editCompany(m.id, {certifications: m.certifications.map(item => item === c ? certificate : item)});
    store.notify(m.id,'certificate', name + ' · ' + check.status, note || 'The demo reviewer updated this site certificate.', '/factory/certificates');
    await store.flush();
    res.json(certificate);
  });
}
