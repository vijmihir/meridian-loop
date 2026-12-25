import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { serif } from '../home/root';

// The document for the shop and the public directories. Colours, type, buttons, header and footer are the homepage's own
// (home.css and nav.tsx in features/home), so the two cannot drift apart. What only these pages need is in features/shop/shop.css.
export const siteMetadata: Metadata = {
  title: { default: 'Meridian Loop', template: '%s · Meridian Loop' },
  description: 'Ask in plain words and get the Asian clothing manufacturers that fit your run size, certificate and country, each requirement checked.',
};
export const siteViewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f3eee7' };

// Anchors glide, as on the homepage. The attribute tells Next to jump straight to the top when the page changes.
export function SiteRoot({ children }: { children: ReactNode }) {
  return <html lang="en" className={serif.variable} data-scroll-behavior="smooth"><body>{children}</body></html>;
}
