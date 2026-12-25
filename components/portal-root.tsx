import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import '../app/globals.css';

// The document for the brand, factory and staff portals. The public pages, the shop and the assistant page have their
// own (features/site/root.tsx), so neither side's styles reach the other. Going between them loads a new page.
export const metadata: Metadata = { title: { default: 'Meridian Loop', template: '%s · Meridian Loop' }, description: 'Discover the people, places and evidence behind the clothes we make.' };
export default function PortalRoot({ children }: { children: ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
