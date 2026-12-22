'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { Product, ShopBrand } from '../../shared/product';
import { claimLabels, ownWords } from '../../shared/claims';
import { Photo, Tiles, Waiting, kinds, money, photosOf, place, plural, useResource } from './parts';

export function ShopBrands() {
  const brands = useResource<ShopBrand[]>('/brands'), { value: products, error, retry } = useResource<Product[]>('/products');
  const selling = products && brands.value && [...new Set(products.map(p => p.brandId))].map(id => ({ brand: brands.value!.find(b => b.id === id), items: products.filter(p => p.brandId === id) }));
  return <section className="wrap shop-listing"><header><h1>Shop by brand</h1></header>
    {selling ? <><ul className="shop-brands">{selling.map(({ brand: b, items }) => b && <li key={b.id}><Link className="tile tile--portrait" href={'/shop/brands/' + b.id}>
        <div className="tile__media"><Photo photo={photosOf(items[0])[0]} fallback={items[0].image} sizes="(max-width:639px) 100vw, 33vw" eager /></div>
        <div className="tile__head"><h2>{b.name}</h2><span className="tile__price muted">{plural(items.length, 'product')}</span></div>
        <p>{kinds(items)}, from {money(Math.min(...items.map(p => p.price)))}</p><p className="tile__facts">{place(b)}</p></Link></li>)}</ul>
        <p className="shop-more"><span>Looking for another brand?</span> <a className="link" href="/brands">See all {brands.value!.length} on Meridian Loop</a></p></>
      : <Waiting error={brands.error || error} retry={() => { brands.retry(); retry(); }} count={3} />}
  </section>;
}

export function BrandStory({ slug }: { slug: string }) {
  const { value: b, error, retry } = useResource<ShopBrand>('/brands/' + encodeURIComponent(slug)), { value: products } = useResource<Product[]>('/products');
  if (!b || !products) return <div className="wrap shop-listing"><Waiting error={error} retry={retry} shape="split" /></div>;
  const items = products.filter(p => p.brandId === b.id), cover = items[0], line = ownWords(b.about);
  const checked = items.filter(p => p.claims.some(c => c.status === 'checked')).length;
  const facts: [string, string | number | undefined][] = [['Based in', place(b)], ['Started', b.founded], ['In the shop', items.length ? plural(items.length, 'product') + ', ' + (checked || 'none') + ' with a checked claim' : undefined]];
  return <>
    <section className={'wrap shop-split is-top' + (cover ? ' is-photo' : '')}><div><h1>{b.name}</h1><p className="t-lead">{line ? '“' + line + '”' : items.length ? kinds(items) + '.' : 'A brand on Meridian Loop.'}</p>{line && <span className="shop-status">{claimLabels.brand}</span>}
        <dl className="shop-spec">{facts.map(([name, text]) => text && <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        {cover && <p className="shop-fine">What we checked is on each product page.</p>}</div>
      {cover && <div className="frame frame--photo"><Photo className="frame__img" photo={photosOf(cover).at(-1)!} fallback={cover.image} ratio={1} sizes="(max-width:1023px) 100vw, 50vw" eager /></div>}</section>
    <section className="wrap" aria-labelledby="items-h">{items.length ? <><h2 id="items-h">From {b.name}</h2><Tiles products={items} /></>
      : <div className="shop-note"><h2 id="items-h">Nothing for sale yet</h2><p>{b.name} has not listed a product in the shop.</p><Link className="btn btn--primary" href="/shop/products">All products</Link></div>}</section>
  </>;
}

// Every company on the platform, for people who came to look one up. The shop itself links only to brands.
export function Directory({ kind }: { kind: 'brands' | 'factories' }) {
  const { value, error, retry } = useResource<ShopBrand[]>(kind === 'brands' ? '/brands' : '/manufacturers'), [q, setQ] = useState('');
  const list = value?.filter(b => (b.name + ' ' + place(b) + ' ' + (b.sells || b.makes || '')).toLowerCase().includes(q.trim().toLowerCase()));
  return <section className="wrap shop-listing"><header><h1>{kind === 'brands' ? 'Brands' : 'Factories'} on Meridian Loop</h1><p className="t-lead">Each line is the company’s own summary.{kind === 'factories' && ' Its profile shows what was checked.'}</p></header>
    <div className="shop-tools is-directory"><nav className="shop-types" aria-label="Directory">{(['brands', 'factories'] as const).map(k => <Link key={k} className="shop-chip" href={'/' + k} aria-current={k === kind ? 'page' : undefined}><span>{k === 'brands' ? 'Brands' : 'Factories'}</span></Link>)}</nav>
      <label className="field"><span className="shop-sr">Find {kind}</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={'Name, place or ' + (kind === 'brands' ? 'product' : 'garment')} /></label>
      {list && <p role="status">{list.length} of {value!.length}</p>}</div>
    {!list ? <Waiting error={error} retry={retry} shape="rows" count={8} /> : list.length ? <ul className="shop-rows">{list.map(b => <li key={b.id}><a href={kind === 'brands' ? '/shop/brands/' + b.id : '/app.html#/m/' + b.id}><strong>{b.name}</strong><span>{b.sells || b.makes}</span><span>{place(b)}</span></a></li>)}</ul>
      : <div className="shop-note"><h2>No match</h2><p>Try a shorter name or a country.</p><button type="button" className="btn btn--primary" onClick={() => setQ('')}>Clear search</button></div>}
  </section>;
}

export function MerchantDemo({ slug }: { slug: string }) {
  return <Suspense><Merchant slug={slug} /></Suspense>;
}
function Merchant({ slug }: { slug: string }) {
  const { value: p, error, retry } = useResource<Product>('/products/' + encodeURIComponent(slug)), size = useSearchParams()?.get('size');
  if (!p) return <div className="wrap shop-listing"><Waiting error={error} retry={retry} shape="split" /></div>;
  return <section className="wrap shop-split is-top is-photo"><div><h1>Over to {p.brandName}</h1>
      <p className="t-lead">Demo merchant handoff. In a live listing you would now be at the brand’s own checkout. The brand takes the payment, delivers the order and handles returns.</p>
      <dl className="shop-spec"><div><dt>Item</dt><dd>{p.name}</dd></div>{size && p.sizes.includes(size) && <div><dt>Size</dt><dd>{size}</dd></div>}<div><dt>Price</dt><dd>{money(p.price)}</dd></div></dl>
      <p><a className="btn btn--primary" href={'/shop/products/' + slug}>Return to {p.name}</a></p></div>
    <div className="frame frame--photo"><Photo className="frame__img" photo={photosOf(p)[0]} fallback={p.image} ratio={1} sizes="(max-width:1023px) 100vw, 50vw" eager /></div></section>;
}
