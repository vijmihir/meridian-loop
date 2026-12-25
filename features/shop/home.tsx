'use client';
import Link from 'next/link';
import type { Product, ShopHome } from '../../shared/product';
import { claimLabels } from '../../shared/claims';
import { Lines } from '../home/motion';
import { Mark, Photo, Tiles, Waiting, money, photosOf, place, plural, useResource } from './parts';

export function Home() {
  const { value, error, retry } = useResource<ShopHome>('/shop');
  return <>
    <section className="wrap shop-hero" aria-labelledby="shop-h">
      <div className="shop-hero__head"><h1 id="shop-h" className="lines"><span className="line"><span>Everyday cotton</span></span>{' '}<span className="line"><span>from small brands</span></span></h1>
        <div><p className="lede">T-shirts, knits, towels and bedding. Each product page says what we checked, when, and what is still only the brand’s word.</p>
          <div className="shop-cta"><Link className="btn btn--dark" href="/shop/products">Shop all products</Link><Link className="link" href="/shop/brands">Shop by brand</Link></div></div></div>
      {value ? <Tiles products={value.featured} heading="h2" eager /> : <Waiting error={error} retry={retry} />}
    </section>
    {value && <Rest {...value} />}
  </>;
}

function Rest({ featured, collections, brandOfMonth: month, drops }: ShopHome) {
  const proof = featured.find(p => p.claims.some(c => c.status === 'checked')) || featured[0], cover = month && photosOf(month.products[0] || featured[0]);
  return <>
    {proof && <section className="wrap shop-split" aria-labelledby="checks-h">
      <div><Lines id="checks-h" lines={['See what was checked.', 'And what was not.']} />
        <p className="lede">A check covers one paper at one site. Where we have seen no proof, the product page says so.</p>
        <p className="shop-cta"><Link className="link" href={'/shop/products/' + proof.slug}>Open {proof.name}</Link></p></div>
      <div className="shop-proof"><Checks p={proof} /></div>
    </section>}

    <section className="wrap" aria-labelledby="collections-h"><Lines id="collections-h" lines={['Collections']} />
      <ul className="shop-collections">{collections.map((c, i) => {
        const p = c.products[0], shots = photosOf(p);
        return <li key={c.slug}><Link className="tile tile--wide" href={'/shop/products?collection=' + c.slug}>
          <div className="tile__media"><Photo photo={shots[i % shots.length]} fallback={p.image} ratio={16 / 9} sizes="(max-width:639px) 100vw, 50vw" /></div>
          <div className="tile__head"><h3><span>{c.title}</span></h3><span className="tile__price muted">{plural(c.products.length, 'product')}</span></div>
          <p className="tile__facts">{c.note}</p></Link></li>;
      })}</ul></section>

    {month && cover && <section className="wrap shop-split" aria-labelledby="month-h">
      <div><Lines id="month-h" lines={[month.brand.name + '.', 'Brand of the month.']} /><p className="lede">{month.note}</p>
        <dl className="shop-spec"><div><dt>Based in</dt><dd>{place(month.brand)}</dd></div>
          {month.brand.founded && <div><dt>Started</dt><dd>{month.brand.founded}</dd></div>}
          <div><dt>In the shop</dt><dd>{plural(month.products.length, 'product')}</dd></div></dl>
        <p className="shop-cta"><Link className="link" href={'/shop/brands/' + month.brand.id}>Visit {month.brand.name}</Link></p></div>
      <div className="shop-photo"><Photo photo={cover[1] || cover[0]} fallback={month.products[0]?.image} ratio={1} sizes="(max-width:1023px) 100vw, 50vw" /></div>
    </section>}

    {drops.length > 0 && <section className="shop-band" aria-labelledby="drops-h"><div className="wrap">
      <Lines id="drops-h" lines={['Founder drops.', 'Made once, in a fixed number.']} />
      <ul className="shop-drops">{drops.map(({ product: p, run, note }) => {
        const left = Math.min(p.stock, run);
        return <li key={p.slug}><Link className="tile" href={'/shop/products/' + p.slug}>
          <div className="tile__media"><Photo photo={photosOf(p)[0]} fallback={p.image} ratio={1} sizes="(max-width:479px) 100vw, (max-width:1023px) 40vw, 20vw" /></div>
          <div className="shop-drop"><div className="tile__head"><h3><span>{p.name}</span></h3><span className="tile__price">{money(p.price)}</span></div>
            <p className="tile__facts">{p.brandName}</p><p>“{note}”</p>
            <div className="shop-left"><span>{left ? left + ' of ' + run + ' left' : 'All ' + run + ' sold'}</span><i style={{ '--k': left / run } as React.CSSProperties} /></div></div></Link></li>;
      })}</ul></div></section>}
  </>;
}

function Checks({ p }: { p: Product }) {
  const done = p.claims.filter(c => c.status === 'checked').length;
  return <div className="shop-checks">
    <div className="shop-checks__head"><strong>{p.name}</strong><span>{done} of {p.claims.length} checked</span></div>
    <div className="shop-left"><i style={{ '--k': done / p.claims.length } as React.CSSProperties} /></div>
    <ul>{p.claims.map(c => <li key={c.id}><Mark status={c.status} /><span>{c.text}</span><span className="shop-status">{claimLabels[c.status]}</span></li>)}</ul></div>;
}
