'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Product } from '../../shared/product';
import { api } from '../../shared/http';
import { evidenceLabels } from '../../shared/evidence';
import './shop.css';

type Company = {id:string;name:string;city:string;country:string;about:string;sells?:string;makes?:string};
function useResource<T>(path:string,interval?:number): { value?: T; error?: string } {
  const [result,setResult]=useState<{path:string;value?:T;error?:string}>();
  useEffect(()=>{
    let active=true;
    const load=()=>api<T>(path).then(value=>{if(active)setResult({path,value});}).catch((e:Error)=>{if(active)setResult({path,error:e.message});});
    void load(); window.addEventListener('focus',load);
    const timer=interval?setInterval(()=>{if(document.visibilityState==='visible')void load();},interval):undefined;
    return ()=>{active=false;clearInterval(timer);window.removeEventListener('focus',load);};
  },[path,interval]);
  return result?.path===path ? result : {};
}
function Loading({error}:{error?:string}) {return <p role={error?'alert':'status'}>{error||'Loading collection…'}</p>;}
export function Cards({products}:{products:Product[]}) {
  return <div className="catalog-cards">{products.map(p=><Link className="catalog-card" href={'/shop/products/'+p.slug} key={p.slug}>
    <img loading="lazy" src={p.image} alt={p.imageAlt}/><div><small>{p.brandName}</small><h3>{p.name}</h3><span>US${p.price.toFixed(2)}</span></div>
  </Link>)}</div>;
}
export function Catalogue({home=false,brandId}:{home?:boolean;brandId?:string}) {
  const {value:products,error}=useResource<Product[]>('/products');
  const [query,setQuery]=useState(''), [category,setCategory]=useState(''), [inStock,setInStock]=useState(false);
  if (!products) return <Loading error={error}/>;
  const list=products.filter(p=>!brandId||p.brandId===brandId);
  const visible=list.filter(p=>(p.name+' '+p.material+' '+p.brandName).toLowerCase().includes(query.toLowerCase()) && (!category||p.category===category) && (!inStock||p.stock>0));
  const first=list[0];
  return <section className="shop-editorial">
    {home&&first&&<div className="shop-feature"><img src={first.image} alt={first.imageAlt}/><div><span>{first.brandName} · {first.brandCountry}</span>
      <h1>Everyday cotton,<br/>from Kowloon.</h1><p>{first.description}</p><Link className="button" href={'/shop/products/'+first.slug}>Explore the {first.name}</Link><small className="muted">Illustrative garment photograph</small></div></div>}
    {home||brandId?<h2>The collection</h2>:<h1>Shop products</h1>}
    <div className="catalog-filter"><label>Search products<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, brand or material"/></label>
    <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{Array.from(new Set(list.map(p=>p.category))).map(c=><option key={c}>{c}</option>)}</select></label>
    <label className="catalog-check"><input type="checkbox" checked={inStock} onChange={e=>setInStock(e.target.checked)}/> In stock</label></div>
    {visible.length?<Cards products={visible}/>:<p>No products match these filters.</p>}
    <Credits/>
  </section>;
}
export function Directory({kind}:{kind:'brands'|'factories'}) {
  const {value,error}=useResource<Company[]>(kind==='brands'?'/brands':'/manufacturers');
  const [q,setQ]=useState('');
  if(!value)return <Loading error={error}/>;
  const list=value.filter(b=>(b.name+' '+b.country+' '+(b.sells||b.makes||'')).toLowerCase().includes(q.toLowerCase()));
  return <section className="shop-editorial"><h1>{kind==='brands'?'Brand directory':'Factory directory'}</h1>
    <label>Find {kind}<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Name, location or speciality"/></label>
    <div className="catalog-directory">{list.map(b=><Link key={b.id} href={kind==='brands'?'/shop/brands/'+b.id:'/app.html#/m/'+b.id}>
      <div><small>{b.city}, {b.country}</small><h2>{b.name}</h2></div><p>{b.sells||b.makes}</p></Link>)}</div>
    {!list.length&&<p>No companies match your search.</p>}</section>;
}
export function BrandStory({slug}:{slug:string}) {
  const {value:b,error}=useResource<Company>('/brands/'+encodeURIComponent(slug));
  if(!b)return <Loading error={error}/>;
  return <article className="shop-editorial"><small>{b.city}, {b.country}</small><h1>{b.name}</h1><p>{b.about}</p><Catalogue brandId={b.id}/></article>;
}
export function ProductPage({slug}:{slug:string}) {
  const {value:p,error}=useResource<Product>('/products/'+encodeURIComponent(slug),5000);
  const [business,setBusiness]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
  if(!p)return <Loading error={error}/>;
  async function handoff() {
    setBusy(true);setMessage('');
    try {const {url}=await api<{url:string}>('/products/'+slug+'/referral',{method:'POST'});window.location.assign(url);}
    catch(e){setMessage((e as Error).message);setBusy(false);}
  }
  return <article className="shop-editorial">
    <Link href="/shop/products">← Product collection</Link>
    <div className="catalog-detail"><figure><img src={p.image} alt={p.imageAlt}/><figcaption>Illustrative {p.category==='T-shirts'?'garment photograph':'material study'} · demo collection</figcaption></figure>
    <div><Link href={'/shop/brands/'+p.brandId}>{p.brandName}</Link><h1>{p.name}</h1><p className="catalog-price">US${p.price.toFixed(2)}</p><p>{p.description}</p>
    <dl><dt>Material</dt><dd>{p.material}</dd><dt>Available sizes</dt><dd>{p.sizes.join(' · ')}</dd><dt>Availability</dt><dd>{p.stock?'In stock':'Sold out'}</dd></dl>
    <fieldset className="buyer-choice"><legend>Buying for</legend><label><input type="radio" name="buyer" checked={!business} onChange={()=>setBusiness(false)}/> Me</label><label><input type="radio" name="buyer" checked={business} onChange={()=>setBusiness(true)}/> My business</label></fieldset>
    {business?<><Link className="button" href={'/shop/brands/'+p.brandId}>View brand for bulk enquiries</Link><small>Bulk pricing is arranged directly with the brand.</small></>:<>
    <button type="button" disabled={busy||!p.stock} onClick={handoff}>{busy?'Opening…':'Buy on brand’s site'}</button>{!p.merchantUrl&&<small>Demo merchant preview. No orders or payments are taken.</small>}</>}
    {message&&<p role="alert">{message}</p>}</div></div>
    <section className="catalog-evidence"><h2>What we checked</h2><p>Sample evidence linked to this product’s manufacturing site. All reviews shown here are fictional.</p>
      {!p.evidence.length&&<p>No site evidence is linked to this product.</p>}
      {p.evidence.map(e=><div className="evidence-entry" key={e.siteId+e.name}><div><h3>{e.name}</h3><p>{e.factoryName} · {e.siteName}</p></div><div><strong>{evidenceLabels[e.status as keyof typeof evidenceLabels]||'Missing'}</strong><p>{e.scope}</p>{e.checkedOn&&<small>Review date {e.checkedOn.slice(0,10)} · </small>}<small>Valid until {e.validUntil||'unspecified'}</small></div></div>)}</section>
    {p.category==='T-shirts'&&<details className="catalog-fold"><summary>Try-on preview</summary><img src="/editorial/crew.jpg" alt="Adult model wearing an illustrative white cotton tee" width={300}/><p>Pre-made styling photograph on an adult model. Fit varies by garment and size.</p></details>}
    <details className="catalog-fold"><summary>Care, shipping and returns</summary><p>{p.care} {p.shipping} {p.returns}</p></details><Credits/></article>;
}
export function MerchantDemo({slug}:{slug:string}) {
  const {value:p,error}=useResource<Product>('/products/'+encodeURIComponent(slug));
  if(!p)return <Loading error={error}/>;
  return <section className="shop-editorial"><small>Demo merchant handoff</small><h1>{p.brandName}</h1><h2>{p.name}</h2><p>US${p.price.toFixed(2)} · {p.material}</p>
  <p>In a live listing, this referral opens the brand’s own checkout. This fictional merchant accepts no payments.</p><Link className="button" href={'/shop/products/'+slug}>Return to the product</Link></section>;
}
export function Credits(){return <details className="catalog-credits"><summary>Photograph credits</summary><p>Illustrative photographs from Wikimedia Commons. <a href="https://commons.wikimedia.org/wiki/File:White_simple_T-shirt_made_by_COQ_manufacture.jpg">White tee by COQ Brand</a>, <a href="https://commons.wikimedia.org/wiki/File:Worsted_rug_yarn_on_cones.jpg">yarn by Emilymaayy</a>, <a href="https://commons.wikimedia.org/wiki/File:Cloth-roll.jpg">cloth by Samanthafara</a>. <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p></details>;}
