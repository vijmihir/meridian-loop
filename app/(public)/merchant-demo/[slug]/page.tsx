import { MerchantDemo } from '../../../../features/shop/catalogue';
export default async function Page({params}:{params:Promise<{slug:string}>}) { return <MerchantDemo slug={(await params).slug}/>; }
