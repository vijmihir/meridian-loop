import type { Metadata } from 'next';
import { figures } from '../../features/site/figures';
import { Landing } from '../../features/site/landing';

const title = 'Meridian Loop: sourcing assistant for sustainable clothing brands';
export const metadata: Metadata = { title: { absolute: title }, openGraph: { type: 'website', title, description: figures.makers + ' manufacturers in ' + figures.countries + ' Asian countries, searchable in plain words.' } };
export default Landing;
