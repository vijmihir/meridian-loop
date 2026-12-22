import { MerchantDemo } from '../../../../features/shop/brands';
import { Frame } from '../../../../features/shop/frame';
export const metadata = { title: 'Demo merchant' };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { return <Frame><MerchantDemo slug={(await params).slug} /></Frame>; }
