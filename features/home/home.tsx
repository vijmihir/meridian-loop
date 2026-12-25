import { initialState } from '../../server/database/state.js';
import { figures } from '../site/figures';
import { Footer } from '../site/footer';
import { Hero } from './hero';
import { Lines, Pic, Rise } from './motion';
import { Nav } from './nav';
import { Globe } from './globe';
import { coords } from './places';
import brandsImg from '../../public/home/rail.webp';
import makersImg from '../../public/home/stitching.webp';
import shoppersImg from '../../public/home/shirts.webp';
import { Gallery, Story, Transparency, Worlds } from './scenes';
import { Journey } from './journey';
import { stages as journeyStages } from './journey-scenes';

type Maker = { id: string; country: string; city: string };
// The globe: the countries and cities the manufacturer records name. Nothing is added; a city with no entry in places.ts is left off.
const roster = (initialState() as { manufacturers: Maker[] }).manufacturers;
const globeCountries = [...new Set(roster.map(x => x.country))]
  .map(name => { const own = roster.filter(x => x.country === name); return { name, n: own.length, cities: [...new Set(own.map(x => x.city))] }; })
  .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
const globePlaces = [...roster.reduce((m, x) => m.set(x.city + '|' + x.country, (m.get(x.city + '|' + x.country) ?? 0) + 1), new Map<string, number>())]
  .flatMap(([key, n]) => { const [city, country] = key.split('|'); const at = coords[city]; return at ? [{ city, country, lat: at[0], lon: at[1], n }] : []; });
const date = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const worlds = [
  { key: 'brands', label: 'Brands', line: 'Ideas become collections.', cta: 'Explore brands', href: '/shop/brands', img: brandsImg, alt: 'A studio rail of linen and cotton clothes beside a plant', position: '38% 50%' },
  { key: 'makers', label: 'Makers', line: 'Craft brings them to life.', cta: 'Meet the makers', href: '/app.html#/directory', img: makersImg, alt: 'Hands stitching pale cotton cloth', position: '40% 50%' },
  { key: 'shoppers', label: 'Shoppers', line: 'Discover what you wear.', cta: 'Explore the collection', href: '/shop/products', img: shoppersImg, alt: 'A woman in a green linen dress holding linen shirts on a rail', position: '28% 40%' },
];

const looks = [
  { src: '/home/knit.webp', alt: 'Ribbed knitwear laid on dried leaves beside cotton bolls', cap: 'Knitwear, cotton and wool', position: '45% 50%' },
  { src: '/home/folded.webp', alt: 'Folded linen garments beside a sheaf of dried wheat', cap: 'Folded linen', position: '50% 60%' },
  { src: '/home/shirts.webp', alt: 'A woman holding linen shirts and a dress on a rail', cap: 'Linen shirts and dresses', position: '30% 40%' },
];

const stages = [
  { word: 'Fibre', text: 'Cotton, flax and wool begin outdoors. Each maker’s profile names the fibres they work with.', src: '/home/cotton-field.webp', alt: 'A cotton field at harvest', position: '60% 50%' },
  { word: 'Yarn', text: 'Fibre is spun, then dyed. Yarn is where a material first takes on its colour and weight.', src: '/home/yarn.webp', alt: 'Skeins of undyed yarn', position: '50% 50%' },
  { word: 'Fabric', text: 'Threads become cloth on the loom. Minimum order and lead time sit on the same profile.', src: '/home/loom.webp', alt: 'Threads strung on a loom', position: '50% 50%' },
  { word: 'Garment', text: 'Cut, stitched and finished. A product page points back to the facility that made it.', src: '/home/rail.webp', alt: 'A rail of linen and cotton clothes in a bright studio with plants', position: '55% 50%' },
];


const answers = [
  ['How are matches ranked?', 'By the profile lines that satisfy your request, and each answer names the lines it used. Payment never affects ranking.'],
  ['Where do I buy?', 'On each brand’s own website. The shop here shows who made a product and what was checked about it.'],
] as const;

export function Home() {
  const { makers, countries } = figures;
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />

        <section className="sec sec--ivory worlds-sec" id="brands" data-tone="light" aria-labelledby="eco-h">
          <div className="wrap">
            <header className="worlds__head">
              <div>
                <Rise as="p" className="eyebrow">The Meridian Loop ecosystem</Rise>
                <Lines id="eco-h" className="h1" lines={['A world of', 'better fashion.']} />
              </div>
              <Rise delay={250} as="p" className="lede">From the brands that imagine it, to the makers who create it, to the people who wear it.</Rise>
            </header>
            <Worlds worlds={worlds} />
          </div>
        </section>

        <section className="sec sec--sand looks" id="shop" data-tone="light" aria-labelledby="looks-h">
          <div className="wrap looks__head">
            <Lines id="looks-h" className="h2" lines={['Discover fashion']} />
            <Rise delay={120}><p className="lede">Clothes from small brands, shown with the evidence behind them.</p></Rise>
          </div>
          <Gallery>
            {looks.map((l, i) => (
              <figure className="look" key={l.src} data-size={i % 2 ? 'wide' : 'tall'}>
                <Pic src={l.src} alt={l.alt} position={l.position} drift={6} from="bottom" />
                <figcaption>{l.cap}</figcaption>
              </figure>
            ))}
            <div className="look look--end">
              <p className="h3">See the whole collection.</p>
              <p className="look__links"><a className="btn btn--dark" href="/shop/products">Shop all products</a><a className="link" href="/shop/brands">Shop by brand</a></p>
            </div>
          </Gallery>
        </section>

        <section className="sec sec--ivory story-sec" id="makers" data-tone="light" aria-labelledby="behind-h">
          <div className="wrap world">
            <div className="world__copy">
              <Lines id="behind-h" className="h1" lines={['Behind the garment,', 'the hands that made it.']} />
              <Rise delay={200}><p className="lede">From knitters and weavers to denim mills and tailors, each maker is a profile you can read.</p></Rise>
              <Rise delay={300} as="p" className="world__figures"><span><strong>{makers}</strong> manufacturers</span><span><strong>{globePlaces.length}</strong> cities</span><span><strong>{countries}</strong> countries</span></Rise>
              <Rise delay={400} as="p"><a className="link" href="/app.html#/directory">Browse the directory of {makers} manufacturers</a></Rise>
            </div>
            <Globe countries={globeCountries} places={globePlaces} />
          </div>
          <Story stages={stages} />
        </section>

        <section className="sec sec--paper tech" id="how" data-tone="light" aria-labelledby="how-h">
          <div className="wrap tech__head">
            <Lines id="how-h" className="h1" lines={['From the first thread', 'to the finished piece.']} />
            <Rise delay={150}><p className="lede">One request, followed from a brand’s first sentence to the page a shopper reads. Each stage below is drawn from the same records and rules the product runs on.</p></Rise>
          </div>
          <Journey stages={journeyStages({ src: '/home/stitching.webp', alt: 'Hands stitching pale cotton cloth' })} />
          <div className="wrap tech__cta"><a className="btn btn--dark" href="/app.html">Ask the assistant</a><a className="link" href="/app.html#/directory">Browse the directory</a></div>
        </section>

        <section className="sec sec--paper evidence" id="evidence" data-tone="light" aria-labelledby="evidence-h">
          <div className="wrap evidence__head">
            <Lines id="evidence-h" className="h1" lines={['Know what is', 'behind every garment.']} />
            <Rise delay={200}><p className="lede">Each claim on a product names the paper behind it, what that paper covers, and how far it has been checked.</p></Rise>
          </div>
          <div className="wrap">
            <Transparency schemes={figures.byCertificate.slice(0, -1).map(s => ({ name: s.name, note: s.note ?? '', n: parseInt(s.value) }))} answers={answers} />
          </div>
        </section>

        <section className="close" data-tone="dark" aria-labelledby="close-h">
          <Pic className="close__bg" src="/home/linen-line.webp" alt="White linen drying on a line" drift={10} position="50% 40%" from="bottom" />
          <div className="close__copy">
            <Lines id="close-h" className="h1" lines={['Find the garment.', 'Meet the maker.']} />
            <Rise delay={200} className="close__cta">
              <a className="btn btn--light" href="/shop">Explore fashion</a>
              <a className="btn btn--ghost" href="/app.html">Start sourcing</a>
            </Rise>
          </div>
        </section>
      </main>

      <Footer home credits={<details className="credits"><summary>Credits</summary><p>Fashion film and photographs supplied by the Meridian Loop team.</p></details>} />
    </>
  );
}
