import { z } from 'zod';
import { need } from './auth.js';
import * as store from './store.js';
import { certState } from '../data/enrich.js';
import { enrichProduct, featured, collections, brandOfMonth, drops } from '../data/shop.js';
import { bulkSchema, productClaims, shopperText } from '../shared/claims.js';

const productUpdate = z.object({
  price: z.number().positive().max(100000), stock:z.number().int().min(0).max(100000),
  description:z.string().trim().min(1).max(600),
  merchantUrl:z.url({protocol:/^https$/}).max(2048).nullable(),
}).partial().strict().refine(v=>Object.keys(v).length>0);

function view(seed) {
  const {evidenceRefs,...p}=enrichProduct(seed);
  const brand=store.getBrand(p.brandId);
  let country='';
  const evidence=evidenceRefs.map(ref=>{
    const maker=store.getManufacturer(ref.makerId);
    const site=maker?.sites?.find(s=>s.id===ref.siteId);
    const c=site && maker.certifications.find(c=>c.siteId===ref.siteId && c.name===ref.name);
    if (site) country ||= maker.country;
    return {...ref,factoryName:maker?.name,siteName:site?.name,scope:c?.scope || 'Scope unavailable',
      status:c ? certState(c) : 'missing',checkedOn:c?.check?.on || null,validUntil:c?.validUntil || null};
  });
  const claims=productClaims(p,evidence,country);
  return {...p,brandName:brand.name,brandCountry:brand.country,evidence,claims,shopper:shopperText(p,claims)};
}
const listed = slug => { const p=store.getProduct(slug); return p && view(p); };

export function mountProducts(app, { writeLimit }) {
  app.get('/api/products', (_req,res)=>res.json(store.products().map(view)));
  // The shop's front page. Picks that point at a product which is not in this database are left out.
  app.get('/api/shop', (_req,res)=>{
    const {email:_email,contact:_contact,...brand}=store.getBrand(brandOfMonth.id) || {};
    res.json({
      featured: featured.map(listed).filter(Boolean).slice(0,4),
      collections: collections.map(c=>({...c,products:c.products.map(listed).filter(Boolean)})).filter(c=>c.products.length),
      brandOfMonth: brand.id ? {brand,note:brandOfMonth.note,products:store.products().filter(p=>p.brandId===brand.id).map(view)} : null,
      drops: drops.map(d=>({run:d.run,note:d.note,product:listed(d.slug)})).filter(d=>d.product),
    });
  });
  app.param('productSlug',(req,res,next,value)=>{
    const seed=store.getProduct(value);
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
    res.json(listed(req.product.slug));
  });
  app.post('/api/products/:productSlug/referral',async(req,res)=>{
    if(!req.product.stock) return res.status(409).json({error:'This item is out of stock.'});
    const size=req.body?.size;
    if(size!==undefined && !req.product.sizes.includes(size)) return res.status(400).json({error:'Choose one of the listed sizes.'});
    store.track('shop_referral',{who:req.product.brandId,product:req.product.slug,...(size && {size})});
    await store.flush();
    const demo='/merchant-demo/'+req.product.slug+(size ? '?size='+encodeURIComponent(size) : '');
    res.json({url:req.product.merchantUrl || demo, demo:!req.product.merchantUrl});
  });
  // A business asks the brand for a large-order price. The factory is never contacted.
  app.post('/api/products/:productSlug/bulk-request',writeLimit,async(req,res)=>{
    const result=bulkSchema.safeParse(req.body);
    if(!result.success) return res.status(400).json({error:'Check the highlighted fields.',fields:[...new Set(result.error.issues.map(i=>i.path[0]))]});
    const {business,email,quantity,size,note}=result.data, p=req.product;
    if(size && !p.sizes.includes(size)) return res.status(400).json({error:'Choose one of the listed sizes.',fields:['size']});
    store.notify(p.brandId,'bulk',business+' asks for a bulk price',
      quantity.toLocaleString('en')+' × '+p.name+(size ? ', '+size : '')+'. Reply to '+email+'.'+(note ? ' “'+note+'”' : ''),'#/inbox');
    store.track('bulk_request',{who:p.brandId,product:p.slug,quantity});
    await store.flush();
    res.json({ok:true,brandName:p.brandName});
  });
}
