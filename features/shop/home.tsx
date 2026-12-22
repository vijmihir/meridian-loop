'use client';
import Link from 'next/link';
import type { Product, ShopHome } from '../../shared/product';
import { Mark, Photo, Tiles, Waiting, money, photosOf, place, plural, useResource } from './parts';
import { claimLabels } from '../../shared/claims';

export function Home() {
  const { value, error, retry } = useResource<ShopHome>('/shop');
  return <>
    <section className="wrap shop-hero" aria-labelledby="shop-h">
      <div className="shop-hero__head"><h1 id="shop-h">Everyday cotton from small brands</h1>
        <div><p className="t-lead">T-shirts, knits, towels and bedding. Each product page says what we checked, when, and what is still only the brand’s word.</p>
          <div className="btn-row"><Link className="btn btn--primary" href="/shop/products">Shop all products</Link><Link className="btn btn--secondary" href="/shop/brands">Shop by brand</Link></div></div></div>
      {value ? <Tiles products={value.featured} heading="h2" eager /> : <Waiting error={error} retry={retry} />}
    </section>
    {value && <Rest {...value} />}
  </>;
}

function Rest({ featured, collections, brandOfMonth: month, drops }: ShopHome) {
  const proof = featured.find(p => p.claims.some(c => c.status === 'checked')) || featured[0], cover = month && photosOf(month.products[0] || featured[0]);
  return <>
    {proof && <section className="wrap shop-split" aria-labelledby="checks-h">
      <div><h2 id="checks-h">See what was checked. <span className="muted">And what was not.</span></h2>
        <p className="t-lead">A check covers one paper at one site. Where we have seen no proof, the product page says so.</p>
        <p><Link className="link" href={'/shop/products/' + proof.slug}>Open {proof.name}</Link></p></div>
      <div className="panel shop-proof"><Checks p={proof} /></div>
    </section>}

    <section className="wrap" aria-labelledby="collections-h"><h2 id="collections-h">Collections</h2>
      <ul className="shop-collections">{collections.map((c, i) => {
        const p = c.products[0], shots = photosOf(p);
        return <li key={c.slug}><Link className="tile tile--wide" href={'/shop/products?collection=' + c.slug}>
          <div className="tile__media"><Photo photo={shots[i % shots.length]} fallback={p.image} ratio={16 / 9} sizes="(max-width:639px) 100vw, 50vw" /></div>
          <div className="tile__head"><h3>{c.title}</h3><span className="tile__price muted">{plural(c.products.length, 'product')}</span></div>
          <p className="tile__facts">{c.note}</p></Link></li>;
      })}</ul></section>

    {month && cover && <section className="wrap shop-split is-photo" aria-labelledby="month-h">
      <div><h2 id="month-h">{month.brand.name}. <span className="muted">Brand of the month.</span></h2><p className="t-lead">{month.note}</p>
        <ul className="rows"><li><span className="rows__name">Based in</span><span className="rows__value">{place(month.brand)}</span></li>
          {month.brand.founded && <li><span className="rows__name">Started</span><span className="rows__value">{month.brand.founded}</span></li>}
          <li><span className="rows__name">In the shop</span><span className="rows__value">{plural(month.products.length, 'product')}</span></li></ul>
        <p><Link className="link" href={'/shop/brands/' + month.brand.id}>Visit {month.brand.name}</Link></p></div>
      <div className="frame frame--photo"><Photo className="frame__img" photo={cover[1] || cover[0]} fallback={month.products[0]?.image} ratio={1} sizes="(max-width:1023px) 100vw, 50vw" /></div>
    </section>}

    {drops.length > 0 && <section className="shop-band ground-surface" aria-labelledby="drops-h"><div className="wrap">
      <h2 id="drops-h">Founder drops. <span className="muted">Made once, in a fixed number.</span></h2>
      <ul className="shop-drops">{drops.map(({ product: p, run, note }) => {
        const left = Math.min(p.stock, run);
        return <li key={p.slug}><Link className="tile" href={'/shop/products/' + p.slug}>
          <div className="tile__media"><Photo photo={photosOf(p)[0]} fallback={p.image} ratio={1} sizes="(max-width:479px) 100vw, (max-width:1023px) 40vw, 20vw" /></div>
          <div className="shop-drop"><div className="tile__head"><h3>{p.name}</h3><span className="tile__price">{money(p.price)}</span></div>
            <p className="tile__facts">{p.brandName}</p><p>“{note}”</p>
            <div className="shop-left"><span>{left ? left + ' of ' + run + ' left' : 'All ' + run + ' sold'}</span><i style={{ '--k': left / run } as React.CSSProperties} /></div></div></Link></li>;
      })}</ul></div></section>}
  </>;
}

function Checks({ p }: { p: Product }) {
  const done = p.claims.filter(c => c.status === 'checked').length;
  return <div className="ui ui-panel shop-checks">
    <div className="shop-checks__head"><strong>{p.name}</strong><span>{done} of {p.claims.length} checked</span></div>
    <div className="shop-left"><i style={{ '--k': done / p.claims.length } as React.CSSProperties} /></div>
    <ul>{p.claims.map(c => <li key={c.id}><Mark status={c.status} /><span>{c.text}</span><small>{claimLabels[c.status]}</small></li>)}</ul></div>;
}
