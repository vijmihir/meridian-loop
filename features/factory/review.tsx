'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../../shared/http';
import { evidenceLabels } from '../../shared/evidence';
import type { QueueEntry } from './types';
import { body, msg } from './workspace';

export function StaffReview() {
  const [rows,setRows] = useState<QueueEntry[]|null>(null), [error,setError] = useState(''), [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false), [all,setAll] = useState(false);
  const refresh = async () => setRows(await api<QueueEntry[]>('/staff/certificates'));
  useEffect(()=>{void refresh().catch(e=>setError(msg(e)));},[]);
  async function review(e:FormEvent<HTMLFormElement>, c: QueueEntry) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setError(''); setNotice('');
    try {
      await api('/staff/certificates/review',body({...fields, makerId:c.makerId, siteId:c.siteId, name:c.name, revision:c.revision}));
      await refresh(); setNotice('Decision saved for '+c.name+'.');
    } catch(err) {setError(msg(err)); await refresh().catch(()=>{});} finally {setBusy(false);}
  }
  const pending = rows?.filter(r=>r.check?.status==='checking') || [];
  return <><p className="eyebrow">Internal · Sample evidence</p><h1>Certificate review</h1>
    <p>Review the activity covered at each site. Decisions appear on its factory profile and linked products.</p>
    {error && <p className="notice" role="alert">{error}</p>}{notice && <p className="notice" role="status">{notice}</p>}
    {!rows && !error && <p role="status">Loading evidence…</p>}
    {rows && <><label>Queue<select value={all?'all':'pending'} onChange={e=>setAll(e.target.value==='all')}>
      <option value="pending">Awaiting review ({pending.length})</option><option value="all">All site certificates ({rows.length})</option></select></label>
      {!all && !pending.length && <p>All site certificates have a decision.</p>}
      {(all?rows:pending).map(c=><article key={[c.makerId,c.siteId,c.name].join('/')} className="panel"><p className="eyebrow">{c.siteName} · {c.makerName}</p>
        <h2>{c.name}</h2><p>{c.scope} · {c.issuer}</p><p>Expires {c.validUntil || 'unknown'} · {evidenceLabels[c.status]}</p>
        {c.history?.length ? <details><summary>Review history ({c.history.length})</summary><ul>{c.history.map((h,i)=><li key={i}>{h.check?.on || 'Seed record'} · {evidenceLabels[h.check?.status || 'given']} {h.check?.note}</li>)}</ul></details> : null}
        {c.check?.note && <p>Reviewer note · {c.check.note}</p>}
        <form onSubmit={e=>review(e,c)}><label>Decision<select name="decision" defaultValue="approve"><option value="approve">Approve</option><option value="request-changes">Request changes</option><option value="reject">Reject</option></select></label>
          <label>Reviewer note<textarea name="note" maxLength={300} placeholder="Reason for changes or rejection"/></label>
          <button type="submit" disabled={busy}>Record decision</button></form></article>)}</>}
  </>;
}
