import { z } from 'zod';
import { need } from './auth.js';
import * as store from './store.js';
import { seedProducts } from '../data/products.js';
import { certState } from '../data/enrich.js';

const productUpdate = z.object({
  price: z.number().positive().max(100000), stock:z.number().int().min(0).max(100000),
  description:z.string().trim().min(1).max(600),
  merchantUrl:z.url({protocol:/^https$/}).max(2048).nullable(),
}).partial().strict().refine(v=>Object.keys(v).length>0);

function view(seed) {
  const {evidenceRefs,...p}=seed;
  const brand=store.getBrand(p.brandId);
  return {...p,...store.productPatch(p.slug),brandName:brand.name,brandCountry:brand.country,
    evidence:evidenceRefs.map(ref=>{
      const maker=store.getManufacturer(ref.makerId);
      const site=maker?.sites?.find(s=>s.id===ref.siteId);
      const c=site && maker.certifications.find(c=>c.siteId===ref.siteId && c.name===ref.name);
      return {...ref,factoryName:maker?.name,siteName:site?.name,scope:c?.scope || 'Scope unavailable',
        status:c ? certState(c) : 'missing',checkedOn:c?.check?.on || null,validUntil:c?.validUntil || null};
    })};
}
export function mountProducts(app) {
  app.get('/api/products', (_req,res)=>res.json(seedProducts.map(view)));
  app.param('productSlug',(req,res,next,value)=>{
    const seed=seedProducts.find(p=>p.slug===value);
    if (!seed) return res.status(404).json({error:'Product not found.'});
    req.product=view(seed); next();
  });
  app.get('/api/products/:productSlug',(req,res)=>res.json(req.product));
  app.patch('/api/products/:productSlug',need('brand'),async(req,res)=>{
    if(req.product.brandId!==req.user.id) return res.status(403).json({error:'Only the listing brand can edit this product.'});
    const result=productUpdate.safeParse(req.body);
    if(!result.success) return res.status(400).json({error:'Enter valid price, stock, description or HTTPS merchant URL.'});
    store.updateProduct(req.product.slug,result.data);
    await store.flush();
    res.json({...req.product,...result.data});
  });
  app.post('/api/products/:productSlug/referral',async(req,res)=>{
    if(!req.product.stock) return res.status(409).json({error:'This item is out of stock.'});
    store.track('shop_referral',{who:req.product.brandId,product:req.product.slug});
    await store.flush();
    res.json({url:req.product.merchantUrl || '/merchant-demo/'+req.product.slug, demo:!req.product.merchantUrl});
  });
}
