'use client';
import Link from 'next/link';
import {useCallback,useEffect,useState} from 'react';
import type {FormEvent} from 'react';
import {api} from '../../shared/http';
import type {Quote,Rfq,RfqDetail} from '../../shared/marketplace';
import {State,message,useLoad,write} from './data';
import type {Company} from './data';

type Item={slug:string;brandId:string;name:string;price:number;stock:number;material:string};
const getMe=()=>api<{company:Company}>('/me');
const getRequests=()=>api<Rfq[]>('/rfqs');
async function getProducts(){
  const [me,items]=await Promise.all([getMe(),api<Item[]>('/products')]);
  return items.filter(p=>p.brandId===me.company.id);
}
async function overview(){
  const [me,requests,products]=await Promise.all([getMe(),getRequests(),api<Item[]>('/products')]);
  return {brand:me.company,requests,products:products.filter(p=>p.brandId===me.company.id)};
}
function RequestList({items,quotes=false}:{items:Rfq[];quotes?:boolean}){
  return items.length?<div>{items.map(r=><Link className="row-link" key={r.id} href={'/brand/'+(quotes?'quotes':'requests')+'/'+r.id}>
    <strong>{r.title}</strong> · {r.status}<br/>{r.counts.quoted} quotations from {r.counts.invited} invitations · {new Date(r.createdAt).toLocaleDateString('en-GB')}</Link>)}</div>:
    <p>{quotes?'Quotations will appear here when a factory replies.':'Your sourcing requests will appear here.'}</p>;
}
export function Dashboard(){
  const {value,error}=useLoad(overview);
  if(error||!value)return <State error={error}/>;
  return <section className="brand-work"><p className="eyebrow">{value.brand.name}</p><h1>Sourcing desk</h1><p>Manage supplier requests and products for your brand.</p>
    <div className="brand-actions"><Link className="button" href="/brand/find-factory">Find a factory</Link><Link href="/brand/products">View products</Link></div>
    <div className="brand-kpis"><Link href="/brand/requests"><strong>{value.requests.filter(r=>r.status==='open').length}</strong>Open requests</Link>
    <Link href="/brand/quotes"><strong>{value.requests.reduce((n,r)=>n+r.counts.quoted,0)}</strong>Quotations</Link><Link href="/brand/products"><strong>{value.products.length}</strong>Published products</Link></div>
    <h2>Recent requests</h2><RequestList items={value.requests.slice(0,5)}/></section>;
}
export function Profile(){
  const {value,error}=useLoad(getMe);
  if(error||!value)return <State error={error}/>;
  return <section className="brand-work"><h1>Brand profile</h1><h2>{value.company.name}</h2><p>{value.company.city}, {value.company.country}</p><ProfileForm company={value.company}/></section>;
}
function ProfileForm({company}:{company:Company}){
  const [notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);try{await write('/me/profile',data,'PATCH');setNotice('Profile saved.');}catch(err){setNotice(message(err));}finally{setBusy(false);}
  }
  return <form onSubmit={submit} className="panel"><label>Brand story<textarea name="about" required defaultValue={company.about} maxLength={800}/></label>
    <label>Product range<input name="sells" defaultValue={company.sells} required maxLength={200}/></label><label>Contact person<input name="contact" required defaultValue={company.contact} maxLength={80}/></label>
    <button disabled={busy}>Save profile</button><p role="status">{notice}</p></form>;
}
export function Products(){
  const {value,error,refresh}=useLoad(getProducts);
  if(error||!value)return <State error={error}/>;
  return <section className="brand-work"><h1>My products</h1><p>Manage the price and available stock shown in the shop.</p>
  {value.length?value.map(p=><ProductForm key={p.slug} item={p} refresh={refresh}/>):<p>Your brand has no published products.</p>}</section>;
}
function ProductForm({item,refresh}:{item:Item;refresh:()=>void}){
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();const data=new FormData(e.currentTarget);setBusy(true);
    try{await write('/products/'+item.slug,{price:Number(data.get('price')),stock:Number(data.get('stock'))},'PATCH');setNotice('Product updated.');refresh();}
    catch(err){setNotice(message(err));}finally{setBusy(false);}
  }
  return <article className="panel"><h2>{item.name}</h2><p>{item.material}</p><Link href={'/shop/products/'+item.slug}>View in shop</Link>
  <form onSubmit={save}><div className="field-list"><label>Retail price (US$)<input name="price" type="number" min=".01" step=".01" required defaultValue={item.price}/></label>
  <label>Available stock<input type="number" name="stock" min="0" step="1" required defaultValue={item.stock}/></label></div>
  <button disabled={busy}>Save product</button><span role="status">{notice}</span></form></article>;
}
export function Requests({id,quotes}:{id?:string;quotes:boolean}){
  if(id)return <Comparison key={id} id={id}/>;
  return <Collection quotes={quotes}/>;
}
function Collection({quotes}:{quotes:boolean}){
  const {value,error}=useLoad(getRequests);
  if(error||!value)return <State error={error}/>;
  return <section className="brand-work"><h1>{quotes?'Quotations':'Sourcing requests'}</h1><RequestList quotes={quotes} items={quotes?value.filter(r=>r.counts.quoted):value}/><div className="brand-actions"><Link href="/brand/find-factory">Find a factory</Link></div></section>;
}
const dollars=(n?:number)=>typeof n==='number'?'US$'+n.toFixed(2):'—';
const quoteRows:[string,(q:Quote)=>string][]=[
  ['Response',q=>q.status],['Unit price',q=>dollars(q.unitPrice)],['Minimum order',q=>q.moq?q.moq+' pieces':'—'],
  ['Production time',q=>q.leadTimeDays?q.leadTimeDays+' days':'—'],['Sample cost',q=>dollars(q.sampleCost)],['Sample time',q=>q.sampleDays?q.sampleDays+' days':'—'],
  ['Trade terms',q=>q.incoterm||'—'],['Valid until',q=>q.validUntil||'—'],['Factory note',q=>q.note||'—'],['Quotation version',q=>q.status==='quoted'?String(1+(q.revisions?.length||0)):'—'],
];
function Comparison({id}:{id:string}){
  const load=useCallback(()=>api<RfqDetail>('/rfqs/'+encodeURIComponent(id)),[id]);
  const {value,error,refresh}=useLoad(load);
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  useEffect(()=>{const timer=setInterval(()=>{if(document.visibilityState==='visible')refresh();},15000);return()=>clearInterval(timer);},[refresh]);
  async function action(path:string,body:unknown){
    setBusy(true);try{await write('/rfqs/'+encodeURIComponent(id)+'/'+path,body);refresh();setNotice(path==='sample'?'Sample requested.':'Request closed.');}
    catch(err){setNotice(message(err));}finally{setBusy(false);}
  }
  if(error||!value)return <State error={error}/>;
  const r=value;
  return <section className="brand-work"><Link href="/brand/requests">All requests</Link><h1>{r.title}</h1>
  <p>{r.detail}</p><p>Request {r.status} · {r.quantity} units · {r.target}{r.deadline?' · Reply by '+r.deadline:''}</p>
  <h2>Compare quotations</h2><div className="brand-table"><table><thead><tr><th>Terms</th>{r.quotes.map(q=><th key={q.id}>{r.makers.find(m=>m.id===q.makerId)?.name||q.makerId}</th>)}</tr></thead>
  <tbody>{quoteRows.map(([label,render])=><tr key={label}><th scope="row">{label}</th>{r.quotes.map(q=><td key={q.id}>{render(q)}</td>)}</tr>)}
  <tr><th scope="row">Sample</th>{r.quotes.map(q=><td key={q.id}>{q.sampleRequestedAt?'Sample requested':q.status==='quoted'&&r.status==='open'?
    <button disabled={busy} aria-label={'Request sample from '+(r.makers.find(m=>m.id===q.makerId)?.name||q.makerId)} onClick={()=>action('sample',{makerId:q.makerId})}>Request sample</button>:'—'}</td>)}</tr></tbody></table></div>
  <div className="brand-actions"><button onClick={refresh}>Refresh quotations</button>{r.status==='open'&&<button disabled={busy} onClick={()=>action('close',{})}>Close request</button>}</div><p role="status">{notice}</p></section>;
}
