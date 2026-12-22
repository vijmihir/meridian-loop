'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { Fit, Product } from '../../shared/product';
import { evidenceLabels } from '../../shared/evidence';
import { BulkForm, send } from './bulk';
import { MattressCheck } from './mattress';
import { Mark, Photo, Status, Tiles, Waiting, day, money, photosOf, reason, stockLine, swap, useResource } from './parts';
import { TryOn } from './tryon';

const BUYER = 'ml-buyer';
export function ProductPage({ slug }: { slug: string }) {
  // Read again every few seconds, so a decision in the staff queue shows here while the page is open.
  const { value: p, error, retry } = useResource<Product>('/products/' + encodeURIComponent(slug), 5000);
  if (!p) return <div className="wrap shop-listing"><Waiting error={error} retry={retry} shape="split" /></div>;
  return <Detail p={p} key={p.slug} />;
}

function Detail({ p }: { p: Product }) {
  const photos = photosOf(p), fitName = p.fit?.type === 'clothing' ? 'Try it on' : 'Check your mattress';
  const [view, setView] = useState<number | 'fit'>(0), [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : '');
  const { value: all } = useResource<Product[]>('/products');
  const near = (o: Product) => Number(o.brandId === p.brandId) + 2 * Number(o.category === p.category);
  const related = all?.filter(o => o.slug !== p.slug).sort((a, b) => near(b) - near(a)).slice(0, 4) || [];
  const back = <button type="button" className="shop-switch" onClick={() => swap(() => setView(0), '#media .shop-switch')}>Back to photos</button>;
  const details = <dl className="shop-spec">{[['Material', p.shopper.material], ['Care', p.care], ['Features', p.features.join(', ')], ['Shipping', p.shipping], ['Returns', p.returns]].map(([name, text]) => text && <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>;
  function tryOn() { swap(() => setView('fit'), '#media .shop-switch'); document.getElementById('media')?.scrollIntoView({ block: 'nearest' }); }
  return <article>
    <nav className="wrap shop-crumbs" aria-label="Breadcrumb"><Link href="/shop/products">All products</Link><span aria-hidden="true">/</span><Link href={'/shop/products?type=' + encodeURIComponent(p.category)}>{p.category}</Link></nav>
    <div className="wrap shop-product">
      <div id="media">
        {view === 'fit' && p.fit ? p.fit.type === 'clothing' ? <TryOn fit={p.fit} name={p.name} size={size} onSize={setSize} back={back} /> : <MattressCheck fit={p.fit} size={size} onSize={setSize} back={back} />
          : <figure><div className="frame frame--photo frame--square"><Photo className="frame__img" photo={photos[view as number] || photos[0]} fallback={p.image} ratio={1} sizes="(max-width:1023px) 100vw, 55vw" eager />
              {p.fit && <button type="button" className="shop-switch" onClick={tryOn}>{fitName}</button>}</div>
            <figcaption>Stand-in photograph of a similar item.</figcaption></figure>}
        {photos.length > 1 && <div className="shop-thumbs" role="group" aria-label="Photographs">{photos.map((photo, i) => <button type="button" key={photo.src} aria-pressed={view === i} aria-label={'Photograph ' + (i + 1)} onClick={() => setView(i)}><Photo photo={{ ...photo, alt: '' }} fallback={p.image} ratio={1} sizes="72px" /></button>)}</div>}
      </div>
      <div className="shop-buy">
        <p><Link href={'/shop/brands/' + p.brandId}>{p.brandName}</Link></p><h1>{p.name}</h1>
        <p className="shop-price"><strong>{money(p.price)}</strong><span>{stockLine(p)}</span></p><p>{p.shopper.description}</p>
        <Buy p={p} size={size} setSize={setSize} help={p.fit && view !== 'fit' && <button type="button" className="shop-text" onClick={tryOn}>Not sure? {fitName}</button>} />
        <section className="shop-claims" aria-labelledby="checked-h"><header><h2 id="checked-h">What we checked</h2>{p.evidence.length > 0 && <a href="#papers">See the papers</a>}</header>
          <ul>{p.claims.map(c => <li key={c.id}><Mark status={c.status} /><div><strong>{c.text}</strong><p>{c.detail}</p></div><Status claim={c} /></li>)}</ul></section>
      </div>
    </div>

    <section className={'wrap ' + (p.fit ? 'shop-pairs' : 'shop-split is-facts')} aria-labelledby="details-h"><div><h2 id="details-h">Details</h2>{p.fit && details}</div>
      {p.fit ? <div><h2>Measurements</h2><Measurements fit={p.fit} /></div> : details}</section>

    <section className="shop-band ground-surface" id="papers" aria-labelledby="papers-h"><div className="wrap shop-split is-facts">
      <div><h2 id="papers-h">The papers</h2><p>Each paper covers one activity at one site. The papers and checks in this demo are fictional.</p></div>
      {p.evidence.length ? <ul className="shop-papers">{p.evidence.map(e => <li className="evidence-entry" key={e.siteId + e.name}>
          <div><h3>{e.name}</h3><p>{e.factoryName}, {e.siteName}</p><p>Covers {e.scope.charAt(0).toLowerCase() + e.scope.slice(1)}</p></div>
          <div><span className={'shop-status is-' + (e.status === 'checked' || e.status === 'checking' ? e.status : 'missing')}>{evidenceLabels[e.status as keyof typeof evidenceLabels] || 'Missing'}</span>
            <p>{e.checkedOn ? 'On ' + day(e.checkedOn) : 'No check date yet'}</p>{e.validUntil && <p>Valid until {day(e.validUntil)}</p>}</div></li>)}</ul>
        : <p className="t-lead">{p.brandName} has not linked any papers to this product. Treat what it says as its own word.</p>}</div></section>
    {related.length > 0 && <section className="wrap" aria-labelledby="more-h"><h2 id="more-h">You may also like</h2><Tiles products={related} /></section>}
  </article>;
}

// One switch decides the way to buy: a shopper goes to the brand's site, a business asks the brand for a price.
function Buy({ p, size, setSize, help }: { p: Product; size: string; setSize: (s: string) => void; help: React.ReactNode }) {
  const [business, setBusiness] = useState(() => typeof window !== 'undefined' && window.sessionStorage.getItem(BUYER) === 'business');
  const [asking, setAsking] = useState(false), [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  function pick(next: boolean) { setBusiness(next); setAsking(false); setMessage(''); window.sessionStorage.setItem(BUYER, next ? 'business' : 'me'); }
  async function buy() {
    if (!size) { setMessage('Choose a size first.'); document.querySelector<HTMLInputElement>('input[name=size]')?.focus(); return; }
    setBusy(true); setMessage('');
    try { const { url } = await send<{ url: string }>('/products/' + p.slug + '/referral', { size }); window.location.assign(url); }
    catch (e) { setMessage(reason(e)); setBusy(false); }
  }
  return <div className="shop-order">
    <div className="shop-sizes"><fieldset><legend>Size</legend><div>{p.sizes.map(s => <label className="shop-chip" key={s}><input type="radio" name="size" value={s} checked={size === s} onChange={() => { setSize(s); setMessage(''); }} /><span>{s}</span></label>)}</div></fieldset>{help}</div>
    <fieldset className="shop-segment"><legend>Who is this for?</legend><div>{[['Me', false], ['My business', true]].map(([label, value]) => <label key={String(label)}><input type="radio" name="buyer" checked={business === value} onChange={() => pick(value as boolean)} /><span>{label}</span></label>)}</div></fieldset>
    {!business ? <><button type="button" className="btn btn--primary" disabled={busy || !p.stock} onClick={buy}>{!p.stock ? 'Sold out' : busy ? 'Opening' : 'Buy on brand’s site'}</button>
        <p className="shop-fine">{!p.stock ? 'The brand has none left. A business can still ask about a larger order.' : p.merchantUrl ? 'You pay ' + p.brandName + ' on its own site. It delivers and handles returns.' : 'Demo: opens a stand-in for the brand’s site. No order or payment is taken.'}</p></>
      : asking ? <BulkForm p={p} size={size} close={() => swap(() => setAsking(false), '.shop-order > .btn')} />
      : <><button type="button" className="btn btn--primary" onClick={() => setAsking(true)}>Ask bulk price</button><p className="shop-fine">Your request goes to {p.brandName}, never to the factory.</p></>}
    {message && <p className="shop-error" role="alert">{message}</p>}
  </div>;
}

function Measurements({ fit }: { fit: Fit }) {
  const rows = fit.type === 'clothing' ? fit.sizes.map(s => [s.size, s.chest, s.length, s.shoulder, s.sleeve]) : fit.sizes.map(s => [s.size, s.width, s.length, ...(fit.type === 'fitted-sheet' ? [s.pocket] : [])]);
  const head = fit.type === 'clothing' ? ['Size', 'Chest', 'Length', 'Shoulder', 'Sleeve'] : ['Size', 'Width', 'Length', ...(fit.type === 'fitted-sheet' ? ['Pocket'] : [])];
  return <div className="shop-table"><table><caption>In centimetres, from the brand.{fit.type === 'clothing' && ' The chest is measured flat, edge to edge.'}</caption><thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map(r => <tr key={r[0]}>{r.map((c, i) => i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>)}</tr>)}</tbody></table></div>;
}
