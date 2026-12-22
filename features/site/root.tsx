import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import './site.css';
import { Kit } from './kit';
import { kitStyles } from './parts';

// The document for the landing page, the public directories and the shop. It loads the kit from public/kit, which is
// never edited; colours and type sit in site.css. The portals keep their own document (components/portal-root.tsx).
const sheets = ['system', 'ui/cards', 'motion/motion', 'layout/layout', 'ui/base'];
// Runs before the first paint, so the hero's entrance never flashes and shows up even if a script fails.
const enter = "const c=document.documentElement.classList;c.add('m-enter','mo-js');setTimeout(()=>c.add('m-enter-done'),700);setTimeout(()=>c.add('mo-safe'),2500)";

export const siteMetadata: Metadata = {
  title: { default: 'Meridian Loop', template: '%s · Meridian Loop' },
  description: 'Ask in plain words and get the Asian clothing manufacturers that fit your run size, certificate and country, each requirement checked.',
};
export const siteViewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff' };

export function SiteRoot({ children }: { children: ReactNode }) {
  return <html lang="en" data-type="software" data-radius="soft" data-ground="sage" data-buttons="arrow" data-motion="" suppressHydrationWarning>
    <head>
      <meta name="site-kind" content="software" />
      {kitStyles(sheets)}
      <script dangerouslySetInnerHTML={{ __html: enter }} />
    </head>
    <body>{children}<Kit /></body>
  </html>;
}
