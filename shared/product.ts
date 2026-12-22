export type Evidence = {
  name:string; makerId:string; siteId:string; siteName:string; factoryName:string; scope:string; status:string;
  checkedOn:string|null; validUntil:string|null;
};
export type Photo = { src:string; alt:string; by?:string; page?:string; crop?:string };
export type ClaimStatus = 'checked'|'checking'|'brand'|'missing';
export type Claim = { id:string; text:string; status:ClaimStatus; on:string|null; detail:string };
export type GarmentSize = { size:string; chest:number; length:number; shoulder:number; sleeve:number };
export type BeddingSize = { size:string; width:number; length:number; pocket?:number };
export type Fit = { type:'clothing'; tone:'light'|'dark'; cut:number; sizes:GarmentSize[] }
  | { type:'fitted-sheet'|'duvet-cover'; sizes:BeddingSize[] };
export type Product = {
  slug:string; name:string; brandId:string; brandName:string; brandCountry:string; price:number; stock:number;
  description:string; sizes:string[]; material:string; category:string; care:string; image:string; imageAlt:string;
  merchantUrl:string|null; shipping:string; returns:string; evidence:Evidence[];
  fibre:string|null; features:string[]; photos:Photo[]; fit:Fit|null; claims:Claim[];
  shopper:{ material:string; description:string };
};
export type ShopBrand = { id:string; name:string; city:string; country:string; about:string; founded?:number; sells?:string; makes?:string; values?:string[] };
export type ShopHome = {
  featured:Product[];
  collections:{ slug:string; title:string; note:string; products:Product[] }[];
  brandOfMonth:{ brand:ShopBrand; note:string; products:Product[] }|null;
  drops:{ run:number; note:string; product:Product }[];
};
