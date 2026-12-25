import type { ReactNode } from 'react';
import { photoCredits } from '../../data/shop.js';
import { Nav } from '../home/nav';
import { Footer } from '../site/footer';
import { ShopBar } from './bar';
import './shop.css';

const credits = <details className="credits"><summary>Stand-in photographs via Unsplash, showing similar items</summary>
  <p>Photographs by {photoCredits.map((c, i) => <span key={c.page}>{i > 0 && ', '}<a href={c.page} rel="noreferrer" target="_blank">{c.by}</a></span>)}.</p></details>;

// The shop's pages and the public directories: the homepage's header and footer around their own content.
export function Frame({ shop, children }: { shop?: boolean; children: ReactNode }) {
  return <>
    <Nav at={shop ? 'shop' : 'site'} />
    <main id="main" tabIndex={-1} data-tone="light"><div className="shop">{shop && <ShopBar />}{children}</div></main>
    <Footer credits={credits} />
  </>;
}
