// The five scenes of the technology story. Server-rendered from journey-data.ts, so the browser gets markup, not data.
// Each element that builds up carries `at` (the step it appears on) and `d` (a small stagger inside that step);
// journey.css turns the stage's current step, --ph, into opacity, movement and line drawing.
import type { CSSProperties } from 'react';
import { claimLabels } from '../../shared/claims';
import { journey as j, BRIEF } from './journey-data';
import type { Requirements } from '../../shared/marketplace';
import type { JourneyStage } from './journey';

const at = (n: number, d = 0, extra = ''): { className: string; style: CSSProperties } => ({ className: ('at ' + extra).trim(), style: { ['--at' as string]: n, ['--d' as string]: d } as CSSProperties });
const date = (iso: string | null) => iso ? new Date(iso.slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
const usd = (n: number) => 'US$' + n.toFixed(2);
const r = j.requirements as Requirements;

function Brief() {
  const rows: [string, string, boolean][] = [
    ['Garment', r.product, r.must.includes('product')],
    ['Material', r.material.replace(/^./, c => c.toUpperCase()), r.must.includes('material')],
    ['Quantity', r.quantity + ' pieces', r.must.includes('quantity')],
    ['Target price', 'Under US$' + r.price + ' per unit', r.must.includes('price')],
    ['Timeline', 'Within ' + Math.round((r.days ?? 0) / 7) + ' weeks (' + r.days + ' days)', r.must.includes('days')],
    ['Sustainability', r.certifications.join(', ') + ' certified', r.must.includes('certifications')],
  ];
  return (
    <div data-fit className="s1">
      <figure {...at(1, 0, 's1__sketch')}>
        <svg viewBox="0 0 240 270" role="img" aria-label="Line sketch of a crew-neck T-shirt">
          <path className="draw" pathLength={1} d="M80 22 60 30 22 54 46 100 68 88V238H172V88L194 100 218 54 180 30 160 22C152 40 134 48 120 48 106 48 88 40 80 22Z" />
          <path className="draw" pathLength={1} style={{ ['--d' as string]: 5 } as CSSProperties} d="M84 26C92 42 106 52 120 52 134 52 148 42 156 26" />
          <path className="draw draw--dash" pathLength={1} style={{ ['--d' as string]: 9 } as CSSProperties} d="M68 220H172M68 224H172" />
          <path className="draw draw--fine" pathLength={1} style={{ ['--d' as string]: 11 } as CSSProperties} d="M18 252H222M18 246V258M222 246V258" />
        </svg>
        <figcaption>Illustrative sketch</figcaption>
        <ul className="s1__swatches" aria-label="Material references, illustrative">
          {['/home/knit.webp', '/home/ivory-linen.webp', '/home/yarn.webp'].map((src, i) => (
            <li key={src} {...at(1, 4 + i * 3, 'swatch')}><img src={src} alt="" decoding="async" /></li>
          ))}
        </ul>
      </figure>
      <div className="s1__brief">
        <p className="s1__said at" style={{ ['--at' as string]: 1, ['--d' as string]: 6 } as CSSProperties}>“{BRIEF}”</p>
        <dl className="s1__rows">
          {rows.map(([k, v, must], i) => (
            <div key={k} {...at(2, i * 3, 'row')}>
              <dt>{k}</dt><dd>{v}</dd>
              {must ? <span className="must at" style={{ ['--at' as string]: 3, ['--d' as string]: i * 3 } as CSSProperties}>Must have</span> : <span />}
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function Matching() {
  const { map, funnel, ranked, total } = j;
  const n = funnel.length;
  return (
    <div data-fit className="s2" style={{ ['--n' as string]: n } as CSSProperties}>
      <figure className="s2__map" aria-label={'Where the ' + total + ' sample makers are'}>
        <svg viewBox={`0 0 ${map.w} ${map.h}`} role="img" aria-label="Map of Asia with the cities of the sample makers">
          <path className="s2__land" d={map.path} />
          {map.dots.map(d => (
            <circle key={d.id} className={'dot' + (d.out === -1 ? ' dot--in' : '')} cx={d.x} cy={d.y} r="7"
              style={{ ['--gone' as string]: d.out === -1 ? 99 : d.out, ['--i' as string]: d.x % 9 } as CSSProperties} />
          ))}
        </svg>
      </figure>
      <div className="s2__side">
        <p className="s2__count at" style={{ ['--at' as string]: 1 } as CSSProperties}><strong>{total}</strong> makers in the sample directory</p>
        <ol className="s2__funnel">
          {funnel.map((f, i) => (
            <li key={f.field} {...at(2 + i, 0, 'step')}>
              <span>{f.label}</span><b>{f.left}</b>
            </li>
          ))}
        </ol>
        <div className="s2__ranked at" style={{ ['--at' as string]: 2 + n } as CSSProperties}>
          <p className="s2__ranked-h">Ranked, from those that passed</p>
          <ol>
            {ranked.map((m, i) => (
              <li key={m.id} {...at(2 + n, i * 4)}>
                <span className="s2__score">{m.score}</span>
                <span><b>{m.name}</b><small>{m.city}, {m.country} · minimum run {m.moq}</small></span>
              </li>
            ))}
          </ol>
          <p className="s2__held-h at" style={{ ['--at' as string]: 2 + n, ['--d' as string]: 5 } as CSSProperties}>Held back at “{j.lastLabel}”</p>
          <ul className="s2__held">
            {j.held.map((m, i) => (
              <li key={m.id} {...at(2 + n, 6 + i * 4)}><b>{m.name}</b><small>{m.why}</small></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const status = (s: string) => ({ quoted: 'Quoted', declined: 'Declined', requested: 'Waiting' }[s] ?? s);
function Rfq() {
  const q = j.rfq;
  const lowest = Math.min(...q.replies.flatMap(x => x.unitPrice ?? []));
  return (
    <div data-fit className="s3">
      <div {...at(1, 0, 's3__band')}><img src="/home/weaving.webp" alt="Threads on a weaving loom" decoding="async" /></div>
      <div className="s3__ticket at" style={{ ['--at' as string]: 1 } as CSSProperties}>
        <p><span>Request {q.id}</span><b>{q.title}</b></p>
        <p><span>From</span><b>{q.brand}</b></p>
        <p><span>Quantity</span><b>{q.quantity} pieces</b></p>
        <p><span>Target</span><b>{q.target}</b></p>
        <p><span>Needs</span><b>{q.certifications.join(', ')}</b></p>
      </div>
      <div className="s3__board">
        <ul>
          {q.replies.map((x, i) => (
            <li key={x.id} className={'s3__row s3__row--' + x.status} style={{ ['--d' as string]: i * 6 } as CSSProperties}>
              <span className="at" style={{ ['--at' as string]: 1, ['--d' as string]: 8 + i * 5 } as CSSProperties}><b>{x.name}</b><small>{x.city}, {x.country}</small></span>
              <span className="s3__status at" style={{ ['--at' as string]: 2, ['--d' as string]: i * 4 } as CSSProperties}>{status(x.status)}</span>
              {x.unitPrice != null ? (
                <span className="s3__figs at" style={{ ['--at' as string]: 3, ['--d' as string]: i * 4 } as CSSProperties}>
                  <span><small>Unit price</small><b>{usd(x.unitPrice)}{x.unitPrice === lowest ? <em>Lowest</em> : null}</b></span>
                  <span><small>Minimum run</small><b>{x.moq}</b></span>
                  <span><small>Lead time</small><b>{x.leadTimeDays} days</b></span>
                  <span><small>Sample</small><b>{usd(x.sampleCost ?? 0)}</b><small>{x.sampleDays} days</small></span>
                  <span><small>Terms</small><b>{x.incoterm}</b></span>
                </span>
              ) : <span className="s3__none at" style={{ ['--at' as string]: 3, ['--d' as string]: i * 4 } as CSSProperties}>{x.status === 'declined' ? 'This maker declined to quote.' : 'No reply yet.'}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const paperState: Record<string, string> = { checked: 'Checked against the register', checking: 'Awaiting review', given: 'Factory declaration, not checked', expired: 'Expired', missing: 'Missing', 'changes-requested': 'Changes requested', rejected: 'Rejected', 'not-found': 'Not found on the register' };
function Evidence() {
  const main = j.papers[0];
  const rest = [...j.papers.slice(1).map(p => ({ name: p.name, issuer: p.issuer, status: p.status, validUntil: p.validUntil, scope: p.scope, on: p.checkedOn })), ...j.otherPapers.map(p => ({ ...p, on: null as string | null }))];
  const rows = [{ name: main.name, issuer: main.issuer, status: main.status, validUntil: main.validUntil, scope: main.scope, on: main.checkedOn }, ...rest];
  return (
    <>
      <div {...at(1, 0, 's4__bg')}><img src="/editorial/weaves.jpg" alt="" decoding="async" /></div>
    <div data-fit className="s4">
      <article className="s4__doc at" style={{ ['--at' as string]: 1 } as CSSProperties} aria-label={main.name + ' certificate on file'}>
        <p className="s4__tag">Certificate on file · sample</p>
        <h3>{main.name}</h3>
        <dl>
          <div><dt>Issued by</dt><dd><mark {...at(2)}>{main.issuer}</mark></dd></div>
          <div><dt>Holder</dt><dd>{main.factoryName}</dd></div>
          <div><dt>Site</dt><dd>{main.siteName}, {j.product.country}</dd></div>
          <div><dt>Scope</dt><dd><mark {...at(2, 6)}>{main.scope}</mark></dd></div>
          <div><dt>Valid until</dt><dd><mark {...at(3, 2)}>{date(main.validUntil)}</mark></dd></div>
        </dl>
      </article>
      <div className="s4__review">
        <p className="s4__review-h at" style={{ ['--at' as string]: 3 } as CSSProperties}>Review status, paper by paper</p>
        <ul>
          {rows.map((p, i) => (
            <li key={p.name} {...at(3, 2 + i * 4, 'jpaper jpaper--' + p.status)}>
              <b>{p.name}</b>
              <span className="jpaper__state">{paperState[p.status] ?? p.status}</span>
              <small>{p.scope}{p.status === 'checked' && p.on ? ' · checked ' + date(p.on) : p.validUntil ? ' · to ' + date(p.validUntil) : ''}</small>
            </li>
          ))}
        </ul>
        <p className="s4__chain at" style={{ ['--at' as string]: 4, ['--d' as string]: 16 } as CSSProperties}>{main.name} <i /> {main.siteName} <i /> {main.factoryName} <i /> {j.product.name}</p>
        <p className="s4__rule at" style={{ ['--at' as string]: 4, ['--d' as string]: 20 } as CSSProperties}>On file is not the same as checked. Only a paper a reviewer has checked is called checked.</p>
      </div>
    </div>
    </>
  );
}

function Garment({ made }: { made: { src: string; alt: string } }) {
  const p = j.product;
  return (
    <div className="s5">
      <div className="s5__pics">
        <img className="s5__a" src={made.src} alt={made.alt} decoding="async" />
        <img className="s5__b at" style={{ ['--at' as string]: 1 } as CSSProperties} src={p.image} alt={p.alt} decoding="async" />
      </div>
      <div className="s5__panel at" style={{ ['--at' as string]: 2 } as CSSProperties}>
        <p className="s5__brand">{p.brand}</p>
        <h3>{p.name}</h3>
        <p className="s5__price">US${p.price}</p>
        <dl>
          <div><dt>Material</dt><dd>{p.material}</dd></div>
          <div><dt>Made by</dt><dd>{p.factory}, {p.site}</dd></div>
          <div><dt>Origin</dt><dd>{p.country}</dd></div>
        </dl>
        <ul className="s5__claims">
          {j.claims.map((c, i) => (
            <li key={c.id} {...at(2, 4 + i * 4, 'claim claim--' + c.status)}>
              <span>{c.text}</span><b>{claimLabels[c.status as keyof typeof claimLabels]}{c.on ? ' · ' + date(c.on) : ''}</b>
              <small>{c.detail}</small>
            </li>
          ))}
        </ul>
        <a className="link" href={'/shop/products/' + p.slug}>Open the product page</a>
      </div>
    </div>
  );
}

export const stages = (made: { src: string; alt: string }): JourneyStage[] => [
  { key: 'brief', short: 'Describe the garment once and the platform reads it into fields.', label: 'The brief', title: 'It starts with an idea.', text: 'A brand describes the garment it wants: the material, the run, the price it can pay, the date it needs it and the certificates it will not go without. The platform reads that sentence into fields.', note: 'The sketch is illustrative. The fields are read by the platform’s brief parser, a fixed set of rules, not a language model.', phases: 3, length: 84, scene: <Brief /> },
  { key: 'matching', short: 'Makers are held to the must-haves first. Only those that pass are ranked.', label: 'Intelligent matching', title: 'Find the makers who fit.', text: 'Every maker is held to the must-haves first. Only the ones that pass are ranked, and each score names the lines of the profile it used. A maker that fails a must-have never reaches the list.', note: 'Sample directory. The rules are the ones the product runs on. Payment never affects the order.', phases: 2 + j.funnel.length, length: 168, scene: <Matching /> },
  { key: 'rfq', short: 'One request goes out. Replies come back in one shape, side by side.', label: 'Request and quotations', title: 'Turn a match into an opportunity.', text: 'The brand sends one request to the makers it chooses. Replies come back in the same shape, so price, minimum run, lead time and sample terms can be read side by side.', note: 'A sample request and sample replies from the seeded records. No supplier was contacted.', phases: 3, length: 84, scene: <Rfq /> },
  { key: 'evidence', short: 'A certificate on file is not a certificate verified.', label: 'Certification and evidence', title: 'Look beyond the label.', text: 'A certificate on file is not a certificate verified. Each paper shows its issuer, scope and dates, and its review status. It is tied to the site and the product it covers.', note: 'Sample certificates. A recorded check is against a register; this is not an independent audit.', phases: 4, length: 108, scene: <Evidence /> },
  { key: 'garment', short: 'The shopper sees what the record supports, and what is still open.', label: 'The finished garment', title: 'Every piece has a story.', text: 'The shopper sees what the record supports: the material, who made it and where, and which claims are checked and which are still open.', note: 'A sample product page. The claims are worded by the same rules the shop uses.', phases: 2, length: 66, scene: <Garment made={made} /> },
];
