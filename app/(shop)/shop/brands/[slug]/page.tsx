import { BrandStory } from '../../../../../features/shop/catalogue';
export default async function Page({params}:{params:Promise<{slug:string}>}) { return <BrandStory slug={(await params).slug}/>; }
