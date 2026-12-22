'use client';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { api } from '../../shared/http';
import { certState } from '../../data/enrich';
import { evidenceLabels } from '../../shared/evidence';
import { Requests } from './requests';
import type { FactoryRecord, Invitation, EvidenceStatus } from './types';

export const msg = (e: unknown) => e instanceof Error ? e.message : 'Could not complete this action. Try again.';
export const body = (fields: object, method = 'POST'): RequestInit => ({method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(fields)});
type View = 'dashboard'|'sites'|'profile'|'certificates'|'requests'|'quotes';

function Profile({maker,save}:{maker: FactoryRecord; save: (data: object) => Promise<void>}) {
  return <form className="panel" onSubmit={async e => {e.preventDefault(); await save(Object.fromEntries(new FormData(e.currentTarget)));}}>
    <label>About the factory<textarea required name="about" defaultValue={maker.about} maxLength={800}/></label>
    <label>Products made<input required name="makes" defaultValue={maker.makes} maxLength={200}/></label>
    <label>Materials (comma separated)<input required name="materials" defaultValue={maker.materials.join(', ')}/></label>
    <div className="grid"><label>Minimum order (pieces)<input required type="number" min="1" max="1000000" name="moq" defaultValue={maker.moq}/></label>
    <label>Monthly capacity (pieces)<input required type="number" min="1" max="100000000" name="capacityPerMonth" defaultValue={maker.capacityPerMonth}/></label>
    <label>Production (days)<input required type="number" min="1" max="365" name="leadTimeDays" defaultValue={maker.leadTimeDays}/></label>
    <label>Sampling (days)<input required type="number" min="1" max="120" name="sampleDays" defaultValue={maker.sampleDays}/></label></div>
    <button type="submit">Save factory profile</button></form>;
}

function Certificates({maker,submit}:{maker:FactoryRecord; submit:(e:FormEvent<HTMLFormElement>)=>void}) {
  return <><p>These sample records describe the listed scope at each site.</p>
    {maker.certifications.map(c=><article className="panel" key={c.name+c.siteId}>
      <p className="eyebrow">{evidenceLabels[certState(c) as EvidenceStatus]}</p><h2>{c.name}</h2>
      <p>{c.issuer} · {c.scope || 'Scope unrecorded'}</p>
      <p>{maker.sites?.find(s=>s.id===c.siteId)?.name || 'Site unspecified'} · Expires {c.validUntil || 'unknown'}</p>
      {c.check?.on && <small>Decision recorded {c.check.on}</small>}{c.check?.note && <p>{c.check.note}</p>}
    </article>)}
    {!maker.certifications.length && <p>No certificates on file.</p>}
    {!!maker.sites?.length && <details className="panel"><summary>Submit a sample certificate for review</summary><form onSubmit={submit}>
      <label>Site<select name="siteId">{maker.sites.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label>Certificate name<input name="name" required maxLength={80}/></label><label>Issuer<input name="issuer" required maxLength={100}/></label>
      <label>Scope of activity<input name="scope" required maxLength={180}/></label><label>Expiry date<input type="date" name="validUntil" required/></label>
      <button type="submit">Submit for review</button></form></details>}</>;
}
export function FactoryWorkspace({view}:{view:View}) {
  const [data,setData] = useState<{maker:FactoryRecord; requests:Invitation[]}|null>(null);
  const [feedback,setFeedback] = useState(''), [error,setError] = useState(''), [busy,setBusy] = useState(false);
  async function refresh() {
    const [me,requests] = await Promise.all([api<{company:FactoryRecord}>('/me'),api<Invitation[]>('/rfqs')]);
    setData({maker:me.company,requests});
  }
  useEffect(()=>{
    const read = () => { if (document.visibilityState === 'visible') void refresh().catch(e=>setError(msg(e))); };
    read();
    const timer = setInterval(read, 20000);
    window.addEventListener('focus',read);
    return () => {clearInterval(timer);window.removeEventListener('focus',read);};
  },[]);
  async function act(path:string, fields:object, success:string, method='POST') {
    setBusy(true); setFeedback(''); setError('');
    try {await api(path,body(fields,method)); await refresh(); setFeedback(success);}
    catch(e){setError(msg(e));} finally {setBusy(false);}
  }
  if (!data) return <p role="status">{error || 'Opening your factory workspace…'}</p>;
  const {maker,requests} = data;
  const titles = {dashboard:maker.name, profile:'Factory profile', sites:'Production sites',certificates:'Site certificates',requests:'Request inbox',quotes:'Quotations'};
  let content:ReactNode;
  if (view==='profile') content = <Profile maker={maker} save={fields=>act('/me/profile',fields,'Profile saved.','PATCH')}/>;
  if (view==='sites') content = <>{maker.sites?.map(s=><article key={s.id} className="panel"><p className="eyebrow">{maker.city} · {maker.country}</p><h2>{s.name}</h2><p>{s.processes.join(' · ')}</p><p>{maker.materials.join(', ')}</p><Link href="/factory/certificates">View site certificates</Link></article>)}{!maker.sites?.length && <p>No individual production sites on file.</p>}</>;
  if (view==='certificates') content = <Certificates maker={maker} submit={e=>{e.preventDefault(); void act('/me/certificates',Object.fromEntries(new FormData(e.currentTarget)),'Submitted for staff review.');}}/>;
  if (view==='requests'||view==='quotes') content = <Requests view={view} requests={requests} maker={maker} act={act}/>;
  if (view==='dashboard') {
    const waiting = requests.filter(r=>r.status==='open' && r.myQuote?.status==='requested');
    content = <><section className="panel"><p className="eyebrow">Request inbox</p><h2>{waiting.length} {waiting.length===1?'invitation needs':'invitations need'} a response</h2>
    {waiting.slice(0,3).map(r=><p key={r.id}>{r.brand.name} · {r.title} · {r.quantity.toLocaleString()} pieces</p>)}<Link className="button" href="/factory/requests">Open request inbox</Link></section>
    <section className="grid"><div className="panel"><h2>Production</h2><p>{maker.capacityPerMonth.toLocaleString()} pieces per month · {maker.leadTimeDays} day lead</p><Link href="/factory/profile">Edit trade terms</Link></div>
    <div className="panel"><h2>Evidence</h2><p>{maker.certifications.length} sample certificates on file</p><Link href="/factory/certificates">Review site evidence</Link></div></section></>;
  }
  return <><p className="eyebrow">{maker.city} · {maker.country}</p><h1>{titles[view]}</h1>
    {error && <p className="notice" role="alert">{error}</p>}{feedback && <p className="notice" role="status">{feedback}</p>}
    <fieldset disabled={busy} className="factory-fields">{content}</fieldset></>;
}
