export type Evidence = {
  name:string; siteId:string; siteName:string; factoryName:string; scope:string; status:string;
  checkedOn:string|null; validUntil:string|null;
};
export type Product = {
  slug:string; name:string; brandId:string; brandName:string; brandCountry:string; price:number; stock:number;
  description:string; sizes:string[]; material:string; category:string; care:string; image:string; imageAlt:string;
  merchantUrl:string|null; shipping:string; returns:string; evidence:Evidence[];
};
