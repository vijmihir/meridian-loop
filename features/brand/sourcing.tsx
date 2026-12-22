'use client';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useCallback,useState} from 'react';
import type {FormEvent} from 'react';
import type {Match,Requirements,Rfq} from '../../shared/marketplace';
import {api} from '../../shared/http';
import {message,readDraft,saveDraft,State,useLoad,write} from './data';
import type {Draft} from './data';

const example='I need 500 organic cotton T-shirts, under US$8 per unit, within 10 weeks.';
const labels={product:'Product category',quantity:'Quantity (pieces)',material:'Material',price:'Unit price below (US$)',days:'Delivery within (days)',destination:'Destination',certifications:'Required certificates'};
type Field = keyof typeof labels;
export function Finder(){
  const router=useRouter();
  const [text,setText]=useState(example);
  const [requirements,setRequirements]=useState<Requirements|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [revision,setRevision]=useState<string|null>(null);
  async function submit(e:FormEvent){
    e.preventDefault();setBusy(true);setError('');
    try{
      if(!requirements){
        const [draft, extracted] = await Promise.all([readDraft(),write<Requirements>('/matching/extract',{text})]);
        setRevision(draft?.revision??null);
        setRequirements(extracted);
        return;
      }
      await write('/matching/results',requirements);
      await saveDraft({text,requirements,selected:[],submissionId:crypto.randomUUID(),revision});
      router.push('/brand/matches');
    }catch(err){setError(message(err));}finally{setBusy(false);}
  }
  function change(k:Field,val:string){
    if(!requirements)return;
    let v:string|string[]|number|null=val;
    if(k==='certifications') v=val.split(',').map(s=>s.trim());
    if(['quantity','price','days'].includes(k)) v=val===''?null:Number(val);
    setRequirements({...requirements,[k]:v});
  }
  return <section className="brand-work"><h1>Find a factory</h1>
    <p>Describe the garment, order size and delivery window. Review the extracted details before matching.</p>
    <form onSubmit={submit}><div className="panel"><label htmlFor="brief">Sourcing brief</label>
    <textarea id="brief" required maxLength={600} value={text} onChange={e=>{setText(e.target.value);setRequirements(null);}}/></div>
    {requirements && <fieldset className="panel"><legend>Confirm requirements</legend><p>Must-haves exclude factories that cannot meet them.</p>
    <div className="field-list">{(Object.keys(labels) as Field[]).map(k=><div key={k}><label htmlFor={'req-'+k}>{labels[k]}</label>
      <input id={'req-'+k} required={k==='product'||k==='quantity'||requirements.must.includes(k)} type={['quantity','price','days'].includes(k)?'number':'text'}
        step={k==='price'?'0.01':undefined} min={k==='price'?'0.01':'1'} value={k==='certifications'?requirements.certifications.join(','):requirements[k]??''}
        onChange={e=>change(k,e.target.value)} />
      <label className="require"><input type="checkbox" aria-label={labels[k]+' must-have'} disabled={k==='product'} checked={k==='product'||requirements.must.includes(k)}
        onChange={e=>setRequirements({...requirements,must:e.target.checked?[...requirements.must,k]:requirements.must.filter(f=>f!==k)})}/>Must-have</label>
    </div>)}</div></fieldset>}
    {error&&<State error={error}/>}<button disabled={busy}>{requirements?'Find matching factories':'Extract requirements'}</button>
    </form></section>;
}
async function loadResults(){
  const draft=await readDraft();
  return {draft,matches:draft?await write<Match[]>('/matching/results',draft.requirements):[]};
}
function Breakdown({match}:{match:Match}){
  return <details><summary>Score breakdown</summary><ul className="brand-facts">{match.parts.map((p,i)=><li key={i}><strong>{p.label}</strong> · {p.fact} ({Number(p.points.toFixed(1))}/{p.weight} points)</li>)}</ul></details>;
}
function compareRows(matches:Match[]){
  return [
    ['Match score',...matches.map(m=>m.score+'/100')],
    ['Minimum order',...matches.map(m=>m.moq+' pieces')],
    ['Sample turnaround',...matches.map(m=>m.sampleDays+' days')],
    ['Production lead time',...matches.map(m=>m.leadTimeDays+' days')],
    ['Price evidence',...matches.map(m=>m.parts.find(p=>p.field==='price')?.fact||'No price requested')],
    ['Evidence gaps',...matches.map(m=>m.gaps.join(' · ')||'None on this brief')]];
}
function deadline(){
  const d=new Date();let days=0;
  while(days<5){d.setUTCDate(d.getUTCDate()+1);if(d.getUTCDay()>0&&d.getUTCDay()<6)days++;}
  return d.toISOString().slice(0,10);
}
export function Results({compare=false}:{compare?:boolean}){
  const router=useRouter();
  const {value,error,refresh,setValue}=useLoad(loadResults);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [selection,setSelection]=useState<Draft | null>(null);
  const draft=selection ?? value?.draft;
  if(error||!value)return <State error={error}/>;
  if(!draft)return <section className="brand-work"><h1>{compare?'Compare factories':'Factory matches'}</h1><p>Confirm a sourcing brief to see eligible factories.</p><Link href="/brand/find-factory">Create a brief</Link></section>;
  const selectedIds=draft.selected;
  const selected=value.matches.filter(m=>selectedIds.includes(m.id));
  async function select(id:string){
    if(!draft)return;
    setBusy(true);setNotice('');
    const next=selectedIds.includes(id)?selectedIds.filter(s=>s!==id):[...selectedIds,id];
    setSelection({...draft,selected:next});
    try {
      const saved=await saveDraft({...draft,selected:next});
      setValue(current=>current ? {...current,draft:saved} : current);
    } catch(err){setNotice(message(err));refresh();}
    finally{setSelection(null);setBusy(false);}
  }
  async function send(d:Draft){
    setBusy(true);setNotice('');
    try{const r=d.requirements;
      const created=await write<Rfq>('/rfqs',{title:[r.quantity,r.material,r.product].filter(Boolean).join(' '),detail:d.text,quantity:r.quantity,
        target:r.price?'Under US$'+r.price+' per piece':'Open to quotes',materials:r.material?[r.material]:[],certifications:r.certifications,
        makerIds:selected.map(m=>m.id),requirements:r,submissionId:d.submissionId,deadline:deadline()});
      router.push('/brand/requests/'+created.id);
    }catch(err){setNotice(message(err));refresh();}finally{setBusy(false);}
  }
  return <section className="brand-work"><h1>{compare?'Compare factories':'Factory matches'}</h1><p>{draft.text}</p><Link href="/brand/find-factory">Start another brief</Link>
    {compare?<><div className="brand-actions"><Link href="/brand/matches">Edit shortlist</Link></div>
      {selected.length>0?<div className="brand-table"><table><thead><tr><th>Criteria</th>{selected.map(m=><th key={m.id}><Link href={'/brand/factories/'+m.id}>{m.name}</Link></th>)}</tr></thead>
        <tbody>{compareRows(selected).map(([label,...cells])=><tr key={label}><th scope="row">{label}</th>{cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>
        :<p>Select factories from your matching results to compare them.</p>}</>:
      <><p>{value.matches.length} eligible {value.matches.length===1?'factory':'factories'} · Scores use current capability and sample evidence.</p>
        {value.matches.length===0&&<p>Review the must-haves or adjust the price and delivery window to broaden your search.</p>}
        {value.matches.map(m=><article className="panel" key={m.id}><div className="match-header"><h2><Link href={'/brand/factories/'+m.id}>{m.name}</Link></h2><strong className="score">{m.score}/100</strong></div>
          <p>{m.city}, {m.country} · Minimum {m.moq} pieces · {m.leadTimeDays} production days</p>
          {m.gaps.length>0&&<p>Gaps: {m.gaps.join(' · ')}</p>}<Breakdown match={m}/>
          <label className="require"><input type="checkbox" checked={selectedIds.includes(m.id)} disabled={busy} onChange={()=>select(m.id)} aria-label={'Select '+m.name}/> Select for request</label></article>)}
      </>}
    <div className="brand-actions">{!compare&&(busy?<span>Saving shortlist…</span>:<Link href="/brand/compare">Compare selected factories ({selected.length})</Link>)}
    <button disabled={!selected.length||busy} onClick={()=>send(draft)}>Send RFQ to selected factories</button></div>{notice&&<State error={notice}/>}
  </section>;
}
type Factory={name:string;city:string;country:string;about:string;makes:string;materials:string[];processes:string[];capacityPerMonth:number;moq:number;sampleDays:number;leadTimeDays:number;certifications:{name:string;issuer:string;scope?:string;validUntil?:string;check?:{status:string;on?:string}}[]};
export function FactoryProfile({id}:{id:string}){
  const load=useCallback(async()=>{const [factory,result]=await Promise.all([api<Factory>('/manufacturers/'+encodeURIComponent(id)),loadResults()]);return {factory,match:result.matches.find(m=>m.id===id)};},[id]);
  const {value,error}=useLoad(load);
  if(error||!value)return <State error={error}/>;
  const f=value.factory;
  return <section className="brand-work"><Link href="/brand/matches">Factory matches</Link><h1>{f.name}</h1><p>{f.city}, {f.country}</p><p>{f.about}</p>
    {value.match&&<section className="panel"><h2>Match score · {value.match.score}/100</h2><Breakdown match={value.match}/></section>}
    <section className="panel"><h2>Production capabilities</h2><dl><dt>Products</dt><dd>{f.makes}</dd><dt>Materials</dt><dd>{f.materials.join(', ')}</dd><dt>Processes</dt><dd>{f.processes.join(', ')}</dd>
    <dt>Monthly capacity</dt><dd>{f.capacityPerMonth} units</dd><dt>Minimum order</dt><dd>{f.moq} units</dd><dt>Production</dt><dd>{f.leadTimeDays} days</dd><dt>Sampling</dt><dd>{f.sampleDays} days</dd></dl></section>
    <h2>Demo certificate evidence</h2>{f.certifications.length?f.certifications.map(c=><article className="panel" key={c.name}><strong>{c.name}</strong><p>{c.scope||c.issuer} · {c.validUntil&&c.validUntil<new Date().toISOString().slice(0,10)?'expired':c.check?.status||'self-reported'}</p>
    {c.validUntil&&<p>Valid until {c.validUntil}</p>}{c.check?.on&&<p>Reviewed {c.check.on}</p>}</article>):<p>No certificate on file.</p>}</section>;
}
