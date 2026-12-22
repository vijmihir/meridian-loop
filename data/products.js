// Fictional launch collection. Evidence references a named claim at a particular factory site.
const harbour = 'harbour-thread';
const meadow = 'meadow-and-thread';
const sprout = 'little-sprout';
const basics = { image:'/editorial/crew.jpg', imageAlt:'Illustrative white cotton crew-neck T-shirt', category:'T-shirts',
  material:'Organic cotton jersey', sizes:['XS','S','M','L','XL'], care:'Machine wash cold. Reshape and line dry.' };
const woven = { image:'/editorial/weaves.jpg', imageAlt:'Textile study of woven cloth rolls', category:'Home textiles',
  material:'Woven cotton', sizes:['One size'], care:'Wash with similar colours and air dry.' };
const knit = { image:'/editorial/yarn.jpg', imageAlt:'Textile study of soft yarn cones', category:'Knitwear',
  material:'Cotton knit', sizes:['S','M','L'], care:'Wash gently and dry flat.' };
const bedding = { image:'/editorial/weaves.jpg', imageAlt:'Textile study of woven cloth rolls', category:'Bedding',
  material:'Cotton percale', sizes:['Single','Double','Queen','King'], care:'Machine wash warm. Tumble dry low or line dry.' };
const make = (slug, name, brandId, price, description, details, stock=30) => ({
  slug, name, brandId, price, description, stock, ...details, currency:'USD',
  shipping:'Dispatch within five working days.', returns:'Unworn items can be returned within 14 days.',
  merchantUrl:null, evidenceRefs:[], demo:true,
});
export const seedProducts = [
  { ...make('harbour-crew','Harbour Crew',harbour,36,'A relaxed, straight-cut tee in midweight organic cotton jersey. A ribbed neck holds its shape through repeat wears.',basics),
    evidenceRefs:['GOTS','Dye-house assessment'].map(name=>({makerId:'kaveri-organic-knits',siteId:'kaveri-organic-knits-works',name})) },
  make('ribbed-travel-wrap','Ribbed Travel Wrap',harbour,64,'A generous layer for the ferry home, knitted with a narrow rib.',{...knit,sizes:['One size']}),
  make('pier-hand-towel','Pier Hand Towel',harbour,18,'A quick-drying cotton hand towel with a stitched hanging loop.',woven),
  make('studio-crew','Studio Crew',meadow,42,'A close-fitting crew tee with a neatly bound neck.',basics),
  make('weekend-throw','Weekend Throw',meadow,78,'A compact woven throw for a favourite reading chair.',woven),
  make('rib-knit-layer','Rib Knit Layer',meadow,62,'A ribbed cotton pullover with a soft rolled neckline.',knit,0),
  make('breakfast-napkins','Breakfast Napkins',meadow,24,'Four woven cotton napkins finished with a narrow hem.',woven),
  make('nursery-blanket','Nursery Blanket',sprout,39,'A soft knitted blanket for cool mornings.',{...knit,sizes:['One size']}),
  make('cotton-washcloths','Cotton Washcloths',sprout,16,'A set of three small cotton cloths.',woven),
  make('cotton-cot-cover','Cotton Cot Cover',sprout,48,'A light cotton cover with bound edges.',woven),
  // Added to an existing database by migration 003.
  make('percale-fitted-sheet','Percale Fitted Sheet',meadow,74,'A crisp fitted sheet with elastic all the way round and a deep pocket.',bedding),
  make('percale-duvet-cover','Percale Duvet Cover',meadow,128,'A plain duvet cover in cool, matt percale. It closes with buttons.',bedding),
];
