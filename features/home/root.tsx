import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Cormorant_Garamond } from 'next/font/google';
import '@fontsource-variable/manrope';
import './home.css';
import './journey.css';

// The document for the homepage. The shop and the directories have their own (features/site/root.tsx), which takes this font and home.css from here.
export const serif = Cormorant_Garamond({ subsets: ['latin'], variable: '--serif', display: 'swap', weight: ['400', '500', '600'] });

// Runs before first paint. "intro" hides the film until the opening sequence is ready; it is only added when motion is allowed,
// and removed again after 5 seconds if the sequence never started, so the page cannot stay blank.
const first = "const c=document.documentElement.classList;c.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('intro');setTimeout(()=>{if(!document.documentElement.dataset.heroReady)c.remove('intro')},5000)}";

const title = 'Meridian Loop: sustainable fashion, sourced and found';
export const homeMetadata: Metadata = {
  title: { absolute: title },
  description: 'Fashion you can trace. Brands find manufacturers across Asia, and shoppers see who made each garment and what was checked.',
  openGraph: { type: 'website', title, description: 'Brands find manufacturers across Asia. Shoppers see who made each garment and what was checked.' },
};
export const homeViewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#15120f' };

export function HomeRoot({ children }: { children: ReactNode }) {
  return <html lang="en" className={serif.variable} suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: first }} /></head>
    <body>{children}</body>
  </html>;
}
