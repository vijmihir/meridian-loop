import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';

export const metadata: Metadata = { title: { default: 'Meridian Loop', template: '%s · Meridian Loop' }, description: 'Discover the people, places and evidence behind the clothes we make.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
