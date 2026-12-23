import { initialState } from '../../server/database/state.js';
import { figures } from '../site/figures';
import { Hero } from './hero';
import { Lines, Pic, Rise, ScrollWords } from './motion';
import { Nav } from './nav';
import { Ecosystem, Gallery, Story, Transparency } from './scenes';

// Sample records from the same store the directory and the assistant read. The query below is answered from them, not written by hand.
type Maker = { id: string; name: string; country: string; city: string; moq: number; leadTimeDays: number; makes: string; certifications: { name: string; issuer: string; validUntil: string }[] };
const today = new Date().toISOString().slice(0, 10);
const matches = (initialState() as { manufacturers: Maker[] }).manufacturers
  .flatMap(m => { const gots = m.certifications.find(c => c.name === 'GOTS' && c.validUntil >= today); return gots && m.moq <= 500 ? [{ m, gots }] : []; })
  .sort((a, b) => a.m.moq - b.m.moq).slice(0, 3);
const date = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const doors = [
  { name: 'Brands', line: 'Describe what you want made. Meet the manufacturers that can make it, with every requirement checked against their profile.', links: [['Ask the assistant', '/app.html']] as [string, string][], src: '/home/rail.webp', alt: 'A rail of linen and cotton clothes in a bright studio with plants' },
  { name: 'Manufacturers', line: 'Be found by the brands that need what you make. Your certificates, issuers and expiry dates travel with your profile.', links: [['List your company', '/app.html#/join'], ['Find brands for your factory', '/app.html?role=maker']] as [string, string][], src: '/home/weaving.webp', alt: 'Hands drawing threads through a loom', position: '60% 50%' },
  { name: 'Shoppers', line: 'Wear clothes you can read about. Every product shows who made it and what was checked. You buy from the brand itself.', links: [['Shop fashion', '/shop'], ['Shop by brand', '/shop/brands']] as [string, string][], src: '/home/linen-folds.webp', alt: 'Soft folds of natural linen cloth', position: '48% 40%' },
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

const footer: [string, [string, string][]][] = [
  ['Tools', [['Assistant', '/app.html#/'], ['Directory', '/app.html#/directory'], ['List your company', '/app.html#/join']]],
  ['Shop', [['All products', '/shop/products'], ['Shop by brand', '/shop/brands']]],
  ['This page', [['Brands', '#brands'], ['Makers', '#makers'], ['Technology', '#how'], ['Transparency', '#evidence'], ['Questions', '#faq']]],
  ['About', [['Sustainable India', 'https://srishtipal86.wixsite.com/sustainableindia'], ['Email us', 'mailto:hello@meridianloop.example']]],
];

export function Home() {
  const { makers, countries } = figures;
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />

        <section className="sec sec--ivory eco-sec" id="brands" data-tone="light" aria-labelledby="eco-h">
          <div className="wrap">
            <h2 id="eco-h" className="sr">One loop between the people who make clothes and the people who wear them</h2>
            <ScrollWords className="statement" text="Meridian Loop connects the brands that design clothes, the manufacturers that make them and the people who wear them." />
            <Ecosystem doors={doors} />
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
          <div className="wrap story__intro">
            <Lines id="behind-h" className="h1" lines={['Behind the garment,', 'the hands that made it.']} />
            <Rise delay={200}><p className="lede">{makers} manufacturers in {countries} countries, from knitters and weavers to denim mills and tailors. Each one is a profile you can read.</p></Rise>
          </div>
          <Story stages={stages} />
          <p className="wrap story__end"><a className="link" href="/app.html#/directory">Browse the directory of {makers} manufacturers</a></p>
        </section>

        <section className="sec sec--paper tech" id="how" data-tone="light" aria-labelledby="how-h">
          <div className="wrap tech__grid">
            <div className="tech__copy">
              <Lines id="how-h" className="h1" lines={['Ask in plain words.', 'Compare what comes back.']} />
              <Rise delay={150}><p className="lede">Tell the assistant what you want made. It returns the manufacturers whose profiles fit your run size, certificate and country, and names the lines it used.</p></Rise>
              <dl className="tech__steps">
                <Rise><dt>Ask</dt><dd>Fibre, garment, quantity and certificate, as you would say it to a person.</dd></Rise>
                <Rise delay={80}><dt>Compare</dt><dd>Minimum run, lead time and certificates for each maker, side by side.</dd></Rise>
                <Rise delay={160}><dt>Decide</dt><dd>Send a quote request to the ones that fit. Their replies arrive in your inbox.</dd></Rise>
              </dl>
              <p className="tech__cta"><a className="btn btn--dark" href="/app.html">Ask the assistant</a><a className="link" href="/app.html#/directory">Browse the directory</a></p>
            </div>
            <div className="tech__sheet" role="group" aria-label="An example request and the manufacturers that match">
              <Rise><p className="tech__query">Organic cotton clothing, up to 500 pieces, GOTS certified.</p></Rise>
              <ul>
                {matches.map(({ m, gots }, i) => (
                  <Rise as="li" key={m.id} delay={140 + i * 70} className="match">
                    <h3>{m.name}</h3>
                    <p className="match__where">{m.city}, {m.country}</p>
                    <p className="match__makes">{m.makes}</p>
                    <dl>
                      <div><dt>Minimum run</dt><dd>{m.moq} pieces</dd></div>
                      <div><dt>Lead time</dt><dd>{m.leadTimeDays} days</dd></div>
                      <div><dt>Certificate</dt><dd>GOTS, {gots.issuer}, to {date(gots.validUntil)}</dd></div>
                    </dl>
                  </Rise>
                ))}
              </ul>
            </div>
          </div>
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

      <footer className="foot" data-tone="dark" id="contact">
        <div className="wrap foot__grid">
          <div className="foot__brand">
            <a className="nav__logo" href="#top">Meridian Loop</a>
            <p>Matches sustainable clothing brands with manufacturers across Asia, and shows shoppers what was checked. Built in Hong Kong for the HKSTP Ideation Programme 2026.</p>
          </div>
          {footer.map(([name, links]) => <div key={name} className="foot__col"><h3>{name}</h3><ul>{links.map(([label, href]) => <li key={label}><a href={href} rel={href.startsWith('http') ? 'noopener' : undefined}>{label}</a></li>)}</ul></div>)}
        </div>
        <div className="wrap foot__legal">
          <span>&copy; 2026 Meridian Loop. All rights reserved.</span>
          <details className="credits"><summary>Credits</summary><p>Fashion film and photographs supplied by the Meridian Loop team.</p></details>
        </div>
      </footer>
    </>
  );
}
