import type { ReactNode } from 'react';

type Column = [string, [string, string][]];
const tools: Column = ['Tools', [['Assistant', '/app.html#/'], ['Directory', '/app.html#/directory'], ['List your company', '/app.html#/join']]];
const shop: Column = ['Shop', [['All products', '/shop/products'], ['Shop by brand', '/shop/brands']]];
const page: Column = ['This page', [['Brands', '#brands'], ['Makers', '#makers'], ['Technology', '#how'], ['Transparency', '#evidence'], ['Questions', '#faq']]];
const portals: Column = ['Demo portals', [['Brand portal', '/brand/login'], ['Factory portal', '/factory/login'], ['Staff review', '/staff']]];
const about: Column = ['About', [['Sustainable India', 'https://srishtipal86.wixsite.com/sustainableindia'], ['Email us', 'mailto:hello@meridianloop.example']]];

/** One footer for every public page. The homepage lists its own sections where the others list the demo portals. */
export function Footer({ home, credits }: { home?: boolean; credits: ReactNode }) {
  return (
    <footer className="foot" data-tone="dark" id="contact">
      <div className="wrap foot__grid">
        <div className="foot__brand">
          <a className="nav__logo" href={home ? '#top' : '/'}>Meridian Loop</a>
          <p>Matches sustainable clothing brands with manufacturers across Asia, and shows shoppers what was checked. Built in Hong Kong for the HKSTP Ideation Programme 2026.</p>
        </div>
        {[tools, shop, home ? page : portals, about].map(([name, links]) => <div key={name} className="foot__col"><h3>{name}</h3><ul>{links.map(([label, href]) => <li key={label}><a href={href} rel={href.startsWith('http') ? 'noopener' : undefined}>{label}</a></li>)}</ul></div>)}
      </div>
      <div className="wrap foot__legal">
        <span>&copy; 2026 Meridian Loop. {home ? 'All rights reserved.' : 'Demo with fictional companies and checks.'}</span>
        {credits}
      </div>
    </footer>
  );
}
