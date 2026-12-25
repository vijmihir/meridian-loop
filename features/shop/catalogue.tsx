'use client';
import { Suspense, startTransition, useEffect, useOptimistic, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Product, ShopHome } from '../../shared/product';
import { Tiles, Waiting, plural, swap, useResource } from './parts';

const bands: [string, string, (n: number) => boolean][] = [['', 'Any price', () => true], ['under-25', 'Under US$25', n => n < 25], ['25-50', 'US$25 to US$50', n => n >= 25 && n <= 50], ['over-50', 'Over US$50', n => n > 50]];
const sorts: [string, string][] = [['', 'Default'], ['low', 'Price, low to high'], ['high', 'Price, high to low'], ['name', 'Name']];

const Chip = ({ children, ...input }: { children: ReactNode; type: 'radio' | 'checkbox'; name?: string; checked: boolean; onChange: () => void }) => <label className="shop-chip"><input {...input} /><span>{children}</span></label>;

export function Catalogue() {
  return <Suspense fallback={<section className="wrap shop-listing"><h1>All products</h1><Waiting count={8} /></section>}><Listing /></Suspense>;
}
function Listing() {
  const { value: products, error, retry } = useResource<Product[]>('/products');
  const { value: home } = useResource<ShopHome>('/shop');
  const address = useSearchParams()?.toString() || '', [query, setQuery] = useOptimistic(address), params = new URLSearchParams(query), router = useRouter(), path = usePathname() || '';
  const get = (k: string) => params.get(k) || '';
  const set = (changes: Record<string, string>) => {
    const next = new URLSearchParams(query);
    for (const [k, v] of Object.entries(changes)) { if (v) next.set(k, v); else next.delete(k); }
    // The control answers at once; the address follows.
    startTransition(() => { setQuery(next.toString()); router.replace(path + (next.size ? '?' + next : ''), { scroll: false }); });
  };
  const collection = home?.collections.find(c => c.slug === get('collection')), title = collection?.title || (get('q') ? 'Results for “' + get('q') + '”' : 'All products');
  if (!products || (get('collection') && !home)) return <section className="wrap shop-listing"><h1>{title}</h1><Waiting error={error} retry={retry} count={8} /></section>;

  const list = collection?.products || products, types = [...new Set(list.map(p => p.category))];
  const features = [...new Set(list.flatMap(p => p.features))].sort(), chosen = get('features').split(',').filter(f => features.includes(f));
  const words = get('q').toLowerCase().split(/\s+/).filter(Boolean), band = bands.find(b => b[0] === get('price')) || bands[0];
  const shown = list.filter(p => {
    const text = [p.name, p.brandName, p.category, p.shopper.material, p.shopper.description, ...p.features].join(' ').toLowerCase();
    return words.every(w => text.includes(w) || text.includes(w.replace(/s$/, ''))) && (!get('type') || p.category === get('type')) && band[2](p.price)
      && (!get('stock') || p.stock > 0) && (!get('checked') || p.claims.some(c => c.status === 'checked')) && chosen.every(f => p.features.includes(f));
  });
  if (get('sort') === 'low') shown.sort((a, b) => a.price - b.price);
  if (get('sort') === 'high') shown.sort((a, b) => b.price - a.price);
  if (get('sort') === 'name') shown.sort((a, b) => a.name.localeCompare(b.name));
  const active = ['type', 'price', 'stock', 'checked'].some(k => get(k)) || chosen.length > 0;
  const clear = () => swap(() => set({ q: '', type: '', price: '', stock: '', checked: '', features: '' }), '.shop-types input');

  return <section className="wrap shop-listing">
    <header><h1>{title}</h1>{collection && <p className="lede">{collection.note}</p>}{(collection || get('q')) && <p className="shop-cta"><Link className="link" href="/shop/products">See all products</Link></p>}</header>
    <div className="shop-tools">
      <fieldset className="shop-types"><legend className="sr">Type</legend>{['', ...types].map(t => <Chip key={t} type="radio" name="type" checked={get('type') === t} onChange={() => set({ type: t })}>{t || 'All'}</Chip>)}</fieldset>
      <div className="shop-filters">
        <label className="shop-select"><span className="sr">Price</span><select value={band[0]} onChange={e => set({ price: e.target.value })}>{bands.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <Popover label={'Features' + (chosen.length ? ' (' + chosen.length + ')' : '')}>{features.map(f => <label key={f}><input type="checkbox" checked={chosen.includes(f)} onChange={e => set({ features: (e.target.checked ? [...chosen, f] : chosen.filter(x => x !== f)).join(',') })} />{f}</label>)}</Popover>
        <Chip type="checkbox" checked={!!get('stock')} onChange={() => set({ stock: get('stock') ? '' : '1' })}>In stock</Chip>
        <Chip type="checkbox" checked={!!get('checked')} onChange={() => set({ checked: get('checked') ? '' : '1' })}>Has a checked claim</Chip>
        {active && <button type="button" className="shop-text" onClick={clear}>Clear filters</button>}
      </div>
      <div className="shop-count"><p role="status">{plural(shown.length, 'product')}</p>
        <label className="shop-select"><span>Sort</span><select value={get('sort')} onChange={e => set({ sort: e.target.value })}>{sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label></div>
    </div>
    {shown.length ? <Tiles products={shown} heading="h2" sizes="(max-width:767px) 50vw, (max-width:1279px) 33vw, 25vw" />
      : <div className="shop-note"><h2>Nothing matches</h2><p>Try fewer filters or a shorter search.</p><button type="button" className="btn btn--dark" onClick={clear}>Clear search and filters</button></div>}
    <p className="shop-fine">Brands cannot pay for a better place in the shop.</p>
  </section>;
}

// A native disclosure that also closes on Escape or a click elsewhere.
function Popover({ label, children }: { label: string; children: ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const away = (e: Event) => { const d = box.current; if (d?.open && !(e.target instanceof Node && d.contains(e.target))) d.open = false; };
    const key = (e: KeyboardEvent) => { const d = box.current; if (e.key === 'Escape' && d?.open) { d.open = false; d.querySelector('summary')?.focus(); } };
    document.addEventListener('pointerdown', away); document.addEventListener('focusin', away); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('focusin', away); document.removeEventListener('keydown', key); };
  }, []);
  return <details className="shop-pop" ref={box}><summary>{label}</summary><div>{children}</div></details>;
}
