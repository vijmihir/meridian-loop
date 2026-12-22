// Shop details that sit beside a product record: photographs, features, measurements and editorial picks.
// Price, stock, description and evidence stay on the product itself. A field saved on the product wins over these.
// Photographs are stand-ins from Unsplash (unsplash.com/license) and are credited on every page that shows them.
// `crop` keeps the item in frame when a picture is cut to another shape.
const photo = (id, alt, by, page, crop) => ({ src: 'https://images.unsplash.com/photo-' + id, alt, by, page: 'https://unsplash.com/photos/' + page, ...(crop && { crop }) });

// Garments are measured flat, in centimetres. Chest is edge to edge; length runs from the neck seam to the hem.
const garment = (tone, cut, rows) => ({ type: 'clothing', tone, cut,
  sizes: rows.map(([size, chest, length, shoulder, sleeve]) => ({ size, chest, length, shoulder, sleeve })) });

const details = {
  'harbour-crew': {
    fibre: '100% cotton', features: ['Midweight', 'Relaxed fit', 'Machine wash'],
    photos: [
      photo('1521572163474-6864f9cf17ab', 'A person wearing a plain white crew-neck T-shirt', 'Anomaly', 'WWesmHEgXDs'),
      photo('1581655353564-df123a1eb820', 'A white T-shirt on a hanger against a dark plaster wall', 'Haryo Setyadi', 'acn5ERAeSb4'),
      photo('1651761179569-4ba2aa054997', 'A white T-shirt laid flat', 'mockupbee', '4rUYuwJ2vGw'),
    ],
    fit: garment('light', 16, [['XS',46,64,41,19],['S',49,66,43,20],['M',52,69,45.5,21],['L',55,72,48,22],['XL',59,75,51,23]]),
  },
  'studio-crew': {
    fibre: '100% cotton', features: ['Midweight', 'Close fit', 'Machine wash'],
    photos: [photo('1759572095384-1a7e646d0d4f', 'Two folded T-shirts, one black and one pale green, beside cotton stems', 'tian dayong', 'EFCpLBQbxIU')],
    fit: garment('dark', 5, [['XS',42,61,38,17],['S',45,63,40,18],['M',48,66,42,19],['L',51,69,44.5,20],['XL',55,72,47.5,21]]),
  },
  'rib-knit-layer': {
    fibre: '100% cotton', features: ['Long sleeve', 'Relaxed fit', 'Hand wash'],
    photos: [
      photo('1574201635302-388dd92a4c3f', 'A person pulling on a pale ribbed pullover', 'Valna Studio', 'mU88MlEFcoU'),
      photo('1646270968349-dafd9f758e93', 'A stack of folded knits in cream, ochre and brown', 'Meg MacDonald', 'VDdiAsbQQHE'),
    ],
    fit: garment('light', 14, [['S',47,58,40,58],['M',51,61,42,60],['L',55,64,45,62]]),
  },
  'ribbed-travel-wrap': {
    fibre: '100% cotton', features: ['One size', 'Hand wash'],
    photos: [
      photo('1535982368253-05d640fe0755', 'A person wearing a beige knitted wrap over a grey cardigan', 'Candice Picard', 'MP0IUfwrn0A', 'bottom'),
      photo('1737043814915-2e23c00ba7cf', 'The edge of a mauve hand-knitted wrap', 'Maria Kovalets', 'xey1lsgiq18'),
    ],
  },
  'pier-hand-towel': {
    fibre: '100% cotton', features: ['Quick drying', 'Machine wash'],
    photos: [
      photo('1589898362790-edba11d34869', 'A white hand towel over a rail on a pale blue wall', 'Lukas Schroeder', 'sB2K_If9qI0'),
      photo('1619470107732-778affad97c8', 'A beige towel hanging from a ring in low sun', 'Mathias Reding', 'ODbg2UdFiko'),
    ],
  },
  'weekend-throw': {
    fibre: '100% cotton', features: ['One size', 'Machine wash'],
    photos: [
      photo('1605189549971-305d135c8269', 'A cream throw over a green garden chair', 'Elena Kloppenburg', 'gLf442KHYd4'),
      photo('1548536207-7b32566ca27d', 'A pale fringed throw over the back of a dark chair', 'Kate P', 'dDCS9KJ1q8k'),
    ],
  },
  'breakfast-napkins': {
    fibre: '100% cotton', features: ['Set of four', 'Machine wash'],
    photos: [
      photo('1655151865449-7f4a154f84db', 'A folded white napkin on a creased white tablecloth', 'Rosemary Media', '-WZaarW5k8o'),
      photo('1579101403194-24b242aa56e2', 'A cream napkin beside a white plate and a woven mat', 'Katsia Jazwinska', 'rSaWiL0SxSM'),
    ],
  },
  'nursery-blanket': {
    fibre: '100% cotton', features: ['One size', 'Hand wash'],
    photos: [
      photo('1737061556837-02be1a83e665', 'A folded blue knitted blanket on a wooden floor', 'Maria Kovalets', 'cpdxIN8ChVw'),
      photo('1737044248827-52004f1583dd', 'Folded knitted blankets in pale blue and plum', 'Maria Kovalets', 'caQgXCKVb1M'),
    ],
  },
  'cotton-washcloths': {
    fibre: '100% cotton', features: ['Set of three', 'Machine wash'],
    photos: [photo('1596433904500-97b901c5d274', 'Folded cotton cloths stacked on a wooden stool', 'Svitlana', 'HbiRi1Owk9k')],
  },
  'cotton-cot-cover': {
    fibre: '100% cotton', features: ['One size', 'Machine wash'],
    photos: [photo('1614226114676-8e02ac5f4763', 'Pale woven cotton in soft folds', 'Jacinta Christos', 'BDJy8J3R4GY')],
  },
  'percale-fitted-sheet': {
    fibre: '100% cotton', features: ['Deep pocket', 'Machine wash'],
    photos: [
      photo('1564019472231-4586c552dc27', 'An unmade bed with plain grey-white sheets', 'Priscilla Du Preez', '-R2uNyGmeM4'),
      photo('1547104442-044448b73426', 'Plain white sheets, close up', 'Sincerely Media', '56pMIREBAcg'),
    ],
    fit: { type: 'fitted-sheet', sizes: [
      { size: 'Single', width: 92, length: 190, pocket: 35 }, { size: 'Double', width: 137, length: 190, pocket: 35 },
      { size: 'Queen', width: 152, length: 190, pocket: 38 }, { size: 'King', width: 183, length: 190, pocket: 38 } ] },
  },
  'percale-duvet-cover': {
    fibre: '100% cotton', features: ['Button closure', 'Machine wash'],
    photos: [
      photo('1698746044395-85beb2b04522', 'A bed made up in white cotton beside a window', 'byMATTER MADE BETTER', 'dJkL-w-grqA'),
      photo('1542728929-2b5d9a0c8d48', 'White bedding in loose folds', 'Sincerely Media', '9nhxEa3PK30'),
    ],
    fit: { type: 'duvet-cover', sizes: [
      { size: 'Single', width: 150, length: 210 }, { size: 'Double', width: 200, length: 210 },
      { size: 'Queen', width: 220, length: 220 }, { size: 'King', width: 250, length: 220 } ] },
  },
};
export const enrichProduct = p => ({ fibre: null, features: [], photos: [], fit: null, ...details[p.slug], ...p });
export const photoCredits = [...new Map(Object.values(details).flatMap(d => d.photos).map(p => [p.by, { by: p.by, page: p.page }])).values()];

// Chosen by the editorial team. Payment is not an input anywhere in this file.
// The front page shows the first four of these that the database holds.
export const featured = ['harbour-crew', 'percale-duvet-cover', 'nursery-blanket', 'breakfast-napkins', 'studio-crew', 'pier-hand-towel'];
export const collections = [
  { slug: 'warm-days', title: 'For warm, humid days', note: 'Light cotton that washes easily and dries overnight.', products: ['studio-crew', 'harbour-crew', 'pier-hand-towel'] },
  { slug: 'slow-sunday', title: 'A slow Sunday', note: 'Things to sleep in, sit under and eat breakfast on.', products: ['percale-duvet-cover', 'percale-fitted-sheet', 'weekend-throw', 'breakfast-napkins', 'rib-knit-layer'] },
  { slug: 'first-year', title: 'The first year', note: 'Soft cotton for a new arrival.', products: ['nursery-blanket', 'cotton-washcloths', 'cotton-cot-cover'] },
  { slug: 'around-the-house', title: 'Around the house', note: 'Small, useful cloth for the kitchen and bathroom.', products: ['breakfast-napkins', 'pier-hand-towel', 'cotton-washcloths'] },
];
export const brandOfMonth = { id: 'harbour-thread', note: 'Our editors picked Harbour Thread because it publishes the papers behind the Harbour Crew, and says which ones are still being checked.' };
export const drops = [
  { slug: 'ribbed-travel-wrap', run: 60, note: 'Knitted once, in a single run. We will not repeat this one.' },
  { slug: 'weekend-throw', run: 40, note: 'Woven from the yarn left over after our spring order.' },
];
