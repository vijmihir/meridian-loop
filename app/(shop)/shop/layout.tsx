import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Frame } from '../../../features/shop/frame';
export const metadata: Metadata = { title: { default: 'Shop', template: '%s · Meridian Loop' }, description: 'Clothing and home goods from small brands, with what was checked about each one.' };
export default function ShopLayout({ children }: { children: ReactNode }) { return <Frame shop>{children}</Frame>; }
