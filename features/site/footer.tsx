import type { ReactNode } from 'react';
import { Arrow, Mark } from './parts';

const columns: [string, [string, string][]][] = [
  ['Tools', [['Assistant', '/app.html#/'], ['Directory', '/app.html#/directory'], ['List your company', '/app.html#/join']]],
  ['Shop', [['All products', '/shop/products'], ['Shop by brand', '/shop/brands']]],
  ['This page', [['Steps', '#how'], ['Makers', '#makers'], ['Brands', '#brands'], ['Questions', '#faq']]],
  ['About', [['Sustainable India', 'https://srishtipal86.wixsite.com/sustainableindia'], ['Email us', 'mailto:hello@meridianloop.example']]],
];

function Links({ home, credits }: { home?: boolean; credits: ReactNode }) {
  const shown = columns.filter(([name]) => home || name !== 'This page');
  return <div className="closing__links">
    <div className="grid">
      <div className="span-4 stack-4">
        <a className="nav__logo" href={home ? '#top' : '/'}><Mark />Meridian Loop</a>
        <p className="footer__lede">Matches sustainable clothing brands with manufacturers across Asia. Built in Hong Kong for the HKSTP Ideation Programme 2026.</p>
      </div>
      {shown.map(([name, links], i) => <div key={name} className={'span-2 footer__col' + (i ? '' : home ? ' start-5' : ' start-7')}><h3>{name}</h3>
        <ul>{links.map(([label, href]) => <li key={label}><a href={href} rel={href.startsWith('http') ? 'noopener' : undefined}>{label}</a></li>)}</ul></div>)}
    </div>
    <div className="footer__legal">
      <span>&copy; 2026 Meridian Loop. Demo with fictional companies and checks.</span>
      <nav className="footer__portals" aria-label="Demo portals"><a href="/brand/login">Brand portal</a><a href="/factory/login">Factory portal</a><a href="/staff">Staff review</a></nav>
      {credits}
    </div>
  </div>;
}

// The landing page closes on a full screen with the assistant. Every other page ends with the links alone.
export function Footer({ home, credits }: { home?: boolean; credits: ReactNode }) {
  if (!home) return <footer className="footer site-foot"><div className="wrap"><Links credits={credits} /></div></footer>;
  return <footer className="footer closing" id="contact" aria-labelledby="close-h"><div className="wrap">
    <div className="closing__cta close--type">
      <div className="section-head"><h2 id="close-h">Ask the assistant</h2><p>Free in this demo, with no account to make.</p></div>
      <a className="btn btn--primary btn--xl btn--wide" href="/app.html">Ask the assistant<Arrow /></a>
    </div>
    <Links home credits={credits} />
  </div></footer>;
}
