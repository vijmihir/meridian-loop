import { Directory } from '../../../features/shop/brands';
import { Frame } from '../../../features/shop/frame';
export const metadata = { title: 'Brands' };
export default function Page() { return <Frame><Directory kind="brands" /></Frame>; }
