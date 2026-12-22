import type { ReactNode } from 'react';
import { photoCredits } from '../../data/shop.js';
import { Footer } from '../site/footer';
import { Header } from '../site/header';
import { ShopBar } from './bar';
import './shop.css';

const credits = <details className="credits"><summary>Stand-in photographs via Unsplash, showing similar items</summary>
  <p>Photographs by {photoCredits.map((c, i) => <span key={c.page}>{i > 0 && ', '}<a href={c.page} rel="noreferrer" target="_blank">{c.by}</a></span>)}.</p></details>;

// The shop's pages and the public directories: the landing page's header and footer around their own content.
export function Frame({ shop, children }: { shop?: boolean; children: ReactNode }) {
  return <>
    <Header at={shop ? 'shop' : undefined} />
    <main id="top" tabIndex={-1}><div className="shop">{shop && <ShopBar />}{children}</div></main>
    <Footer credits={credits} />
  </>;
}
