'use client';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import type { Claim, ClaimStatus, Photo as PhotoType, Product } from '../../shared/product';
import { api } from '../../shared/http';
import { claimLabels } from '../../shared/claims';

export const money = (n: number) => 'US$' + (Number.isInteger(n) ? n : n.toFixed(2));
export const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const plural = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's');
export const place = (b: { city: string; country: string }) => b.city === b.country ? b.city : b.city + ', ' + b.country;
// "T-shirts, knitwear and bedding", from what is really for sale.
export const kinds = (items: Product[]) => {
  const names = [...new Set(items.map(p => p.category))].map((k, i) => i && !/^[A-Z]-/.test(k) ? k.toLowerCase() : k);
  return names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0] || '';
};
export const stockLine = (p: Product) => p.stock === 0 ? 'Sold out' : p.stock <= 5 ? 'Only ' + p.stock + ' left' : 'In stock';

// For a control that disappears when it is used: draw the change, then hand the keyboard to what took its place.
export function swap(change: () => void, next: string) {
  flushSync(change); document.querySelector<HTMLElement>(next)?.focus({ preventScroll: true });
}

// The browser's own words for a lost connection say little to a shopper.
export const reason = (e: unknown) => e instanceof TypeError ? 'Check your connection, then try again.' : (e as Error).message;

export function useResource<T>(path: string, interval?: number): { value?: T; error?: string; retry: () => void } {
  const [result, setResult] = useState<{ path: string; value?: T; error?: string }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    const load = () => api<T>(path).then(value => { if (active) setResult({ path, value }); })
      // A failed refresh keeps what is already on screen.
      .catch((e: unknown) => { if (active) setResult(r => r?.path === path && r.value ? r : { path, error: reason(e) }); });
    void load(); window.addEventListener('focus', load);
    const timer = interval ? setInterval(() => { if (document.visibilityState === 'visible') void load(); }, interval) : undefined;
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', load); };
  }, [path, interval, attempt]);
  const retry = () => { setResult(undefined); setAttempt(n => n + 1); };
  return result?.path === path ? { ...result, retry } : { retry };
}

// Grey blocks where the content will sit, or what went wrong and a way on.
export function Waiting({ error, retry, shape = 'tiles', count = 4 }: { error?: string; retry?: () => void; shape?: 'tiles' | 'split' | 'rows'; count?: number }) {
  if (error && /not found\.?$/i.test(error)) return <div className="shop-note" role="alert"><h1>{error.replace('.', '')}</h1><p>It may have been removed, or the link has a typing mistake.</p>
    <Link className="btn btn--primary" href="/shop/products">All products</Link></div>;
  if (error) return <div className="shop-note" role="alert"><h2>This did not load</h2><p>{error}</p>
    <div className="btn-row"><button type="button" className="btn btn--primary" onClick={retry}>Try again</button><Link className="btn btn--secondary" href="/shop/products">All products</Link></div></div>;
  return <div className={'shop-wait is-' + shape} role="status"><span className="shop-sr">Loading</span>{Array.from({ length: shape === 'split' ? 2 : count }, (_, i) => <i key={i} />)}</div>;
}

const sized = (src: string, w: number, ratio: number, crop?: string) => src.includes('images.unsplash.com') ? src + '?auto=format&fit=crop&q=75&w=' + w + '&h=' + Math.round(w / ratio) + (crop ? '&crop=' + crop : '') : src;
export const photosOf = (p: Product): PhotoType[] => p.photos.length ? p.photos : [{ src: p.image, alt: p.imageAlt }];
// Remote photographs fall back to the picture stored with the product if they cannot load.
export function Photo({ photo, fallback, ratio = .8, sizes = '50vw', eager = false, className }: { photo: PhotoType; fallback?: string; ratio?: number; sizes?: string; eager?: boolean; className?: string }) {
  const [failed, setFailed] = useState('');
  const src = failed === photo.src && fallback ? fallback : photo.src, remote = src.includes('images.unsplash.com');
  return <img className={className} src={sized(src, 900, ratio, photo.crop)} srcSet={remote ? [400, 700, 1000, 1500].map(w => sized(src, w, ratio, photo.crop) + ' ' + w + 'w').join(', ') : undefined}
    sizes={sizes} alt={photo.alt} loading={eager ? 'eager' : 'lazy'} decoding="async"
    ref={img => { if (img?.complete && !img.naturalWidth && img.currentSrc && failed !== photo.src) setFailed(photo.src); }} onError={() => setFailed(photo.src)} />;
}

const marks = { checked: 'm4.6 8.3 2.3 2.3 4.6-5', checking: 'M8 4.8V8l2.1 1.5', brand: 'M5.4 8h5.2', missing: 'm5.9 5.9 4.2 4.2m0-4.2-4.2 4.2' };
export const Mark = ({ status }: { status: ClaimStatus }) => <svg className={'shop-mark is-' + status} viewBox="0 0 16 16" width="20" height="20" aria-hidden="true"><circle cx="8" cy="8" r="7.25" /><path d={marks[status]} /></svg>;
export const Status = ({ claim }: { claim: Claim }) => <span className={'shop-status is-' + claim.status}>{claimLabels[claim.status]}{claim.status === 'checked' && claim.on && ' ' + day(claim.on)}</span>;

export function Tiles({ products, sizes = '(max-width:767px) 50vw, 25vw', eager, heading: H = 'h3' }: { products: Product[]; sizes?: string; eager?: boolean; heading?: 'h2' | 'h3' }) {
  return <ul className="shop-tiles">{products.map(p => {
    const checked = p.claims.filter(c => c.status === 'checked');
    return <li key={p.slug}><Link className="tile tile--portrait" href={'/shop/products/' + p.slug}>
      <div className="tile__media"><Photo photo={photosOf(p)[0]} fallback={p.image} sizes={sizes} eager={eager} /></div>
      <div className="tile__head"><H>{p.name}</H><span className="tile__price">{money(p.price)}</span></div>
      <p className="tile__facts">{p.brandName}{p.stock <= 5 && ', ' + stockLine(p).toLowerCase()}</p>
      {checked.length > 0 && <p className="shop-tile__check"><Mark status="checked" />{checked.map(c => c.text).join(', ')}<span className="shop-sr">, checked</span></p>}
    </Link></li>;
  })}</ul>;
}
