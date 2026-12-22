'use client';
import { Suspense, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const links = [['All products', '/shop/products'], ['Shop by brand', '/shop/brands']];
export function ShopBar() {
  const route = usePathname() || '';
  return <div className="shop-bar"><div className="wrap">
    <nav aria-label="Shop">{links.map(([label, href]) => <Link key={href} href={href} aria-current={route.startsWith(href) ? 'page' : undefined}>{label}</Link>)}</nav>
    {/* Only the words come from the address, so the bar itself is on the page from the start. */}
    <Suspense fallback={<Search />}><AddressSearch /></Suspense>
  </div></div>;
}
const AddressSearch = () => <Search q={useSearchParams()?.get('q') || ''} />;
function Search({ q = '' }: { q?: string }) {
  const router = useRouter();
  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const words = String(new FormData(e.currentTarget).get('q') || '').trim();
    router.push('/shop/products' + (words ? '?q=' + encodeURIComponent(words) : ''));
  }
  return <form role="search" onSubmit={search}>
    <input key={q} name="q" type="search" defaultValue={q} aria-label="Search the shop" placeholder="Search the shop" />
    <button type="submit" aria-label="Search"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg></button>
  </form>;
}
