import { ProductPage } from '../../../../../features/shop/catalogue';
export default async function Page({params}:{params:Promise<{slug:string}>}) { return <ProductPage slug={(await params).slug}/>; }
