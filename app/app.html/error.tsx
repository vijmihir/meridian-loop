'use client';
import { Nav } from '../../features/home/nav';

export default function MarketplaceError({ reset }: { reset: () => void }) {
  return <>
    <Nav at="site" />
    <main id="main" tabIndex={-1} data-tone="light"><div className="shop market"><div className="wrap"><div className="shop-note">
      <h1>The marketplace could not open</h1>
      <p className="shop-cta"><button className="btn btn--dark" onClick={() => { sessionStorage.removeItem('meridian-chat-v1'); reset(); }}>Try again</button> <a className="shop-text" href="/">Return home</a></p>
    </div></div></div></main>
  </>;
}
