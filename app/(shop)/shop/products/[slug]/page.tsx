import { ProductPage } from '../../../../../features/shop/product';
import { titleOf } from '../../../../../features/shop/titles';
type Props = { params: Promise<{ slug: string }> };
export default async function Page({ params }: Props) { return <ProductPage slug={(await params).slug} />; }
export async function generateMetadata({ params }: Props) { return { title: titleOf((await params).slug) }; }
