'use client';
import Image, { type StaticImageData } from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { api } from '../../shared/http';
import { claimLabels } from '../../shared/claims';
import type { Photo, Product, ShopHome } from '../../shared/product';
import { Pic, Rise, clamp, useMediaQuery, useReducedMotion, useScroll } from './motion';

type World = { key: string; label: string; line: string; cta: string; href: string; img: StaticImageData; alt: string; position: string };

/** Three worlds in one row: the brands that imagine, the makers who create, the people who wear. Local pictures, fixed ratios, mask reveal in turn. */
export function Worlds({ worlds }: { worlds: World[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [failed, setFailed] = useState<string[]>([]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.in = ''; io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <ul className="worlds" ref={ref}>
      {worlds.map((w, i) => (
        <li key={w.key} className="world-panel" style={{ ['--i' as string]: i }}>
          <div className="world-panel__media">
            {failed.includes(w.key) ? null : <Image src={w.img} alt={w.alt} fill placeholder="blur" sizes="(max-width: 899px) 88vw, 31vw" style={{ objectPosition: w.position }} onError={() => setFailed(f => [...f, w.key])} />}
          </div>
          <div className="world-panel__text">
            <p className="world-panel__label"><span>0{i + 1}</span>{w.label}</p>
            <h3 className="world-panel__line">{w.line}</h3>
            <a className="world-panel__cta" href={w.href}>{w.cta}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-6 6 6-6 6" /></svg></a>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Looks in a row. On a wide screen the page stops and the row slides sideways as you scroll down; on a phone, or with
 *  reduced motion, it is an ordinary row you swipe. */
export function Gallery({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const wide = useMediaQuery('(min-width: 900px)');
  const pinned = wide && !reduced;
  const track = useRef<HTMLDivElement>(null), bar = useRef<HTMLSpanElement>(null);
  const dist = useRef(0);
  const sec = useScroll<HTMLDivElement>(p => {
    track.current!.style.transform = `translate3d(${-p * dist.current}px,0,0)`;
    bar.current!.style.transform = `scaleX(${p})`;
  }, pinned);
  useEffect(() => {
    const s = sec.current, t = track.current;
    if (!s || !t || !pinned) return;
    // The section is as tall as the sideways distance plus one screen, so scrolling down moves the row exactly to its end.
    const size = () => { dist.current = Math.max(0, t.scrollWidth - innerWidth); s.style.height = `${innerHeight + dist.current}px`; };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(t);
    addEventListener('resize', size);
    return () => { ro.disconnect(); removeEventListener('resize', size); s.style.height = ''; t.style.transform = ''; };
  }, [pinned, sec]);
  return (
    <div ref={sec} className="gallery" data-pinned={pinned || undefined}>
      <div className="gallery__pin">
        <div className="gallery__track" ref={track} tabIndex={pinned ? undefined : 0} role="group" aria-label="Looks, scroll sideways">{children}</div>
        <span className="gallery__bar" aria-hidden="true"><span ref={bar} /></span>
      </div>
    </div>
  );
}

type Stage = { word: string; text: string; src: string; alt: string; position: string };

/** Fibre, yarn, cloth, garment. The page holds still while a picture wipes over the last and the words take turns. */
export function Story({ stages }: { stages: Stage[] }) {
  const [step, setStep] = useState(0);
  const ref = useScroll<HTMLDivElement>((p, _r, el) => {
    const t = p * stages.length;
    const i = Math.min(stages.length - 1, Math.floor(t));
    setStep(s => (s === i ? s : i));
    // How far through the current stage we are: the picture drifts a little as it is read.
    el.style.setProperty('--drift', String(clamp(t - i)));
  });
  return (
    <div ref={ref} className="story" data-step={step}>
      <div className="story__pin">
        <div className="story__media">
          {stages.map((s, i) => (
            <figure key={s.word} data-state={i < step ? 'done' : i === step ? 'on' : 'wait'}>
              <div><img src={s.src} alt={s.alt} loading="lazy" decoding="async" style={{ objectPosition: s.position }} /></div>
            </figure>
          ))}
        </div>
        <div className="story__text">
          <p className="story__kicker"><span>From fibre to garment</span><span aria-hidden="true">0{step + 1} / 0{stages.length}</span></p>
          <ol className="story__words">
            {stages.map((s, i) => <li key={s.word} data-state={i === step ? 'on' : 'off'} aria-current={i === step || undefined}>{s.word}</li>)}
          </ol>
          <div className="story__caps">
            {stages.map((s, i) => <p key={s.word} data-state={i === step ? 'on' : 'off'}>{s.text}</p>)}
          </div>
        </div>
      </div>
    </div>
  );
}

// The same shop data the shop pages read, fetched once. Nothing below is written by hand.
let pending: Promise<ShopHome> | undefined;
const loadShop = () => (pending ??= api<ShopHome>('/shop').catch(e => { pending = undefined; throw e; }));
function useShop() {
  const [shop, set] = useState<ShopHome>();
  useEffect(() => {
    let on = true;
    loadShop().then(v => on && set(v), () => {});
    return () => { on = false; };
  }, []);
  return shop;
}
const sized = (p: Photo, w: number) => p.src.includes('images.unsplash.com') ? `${p.src}?auto=format&fit=crop&w=${w}&q=80${p.crop ? '&crop=' + p.crop : ''}` : p.src;
const srcSet = (p: Photo) => p.src.includes('images.unsplash.com') ? [500, 900, 1400].map(w => sized(p, w) + ' ' + w + 'w').join(', ') : undefined;
const day = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
// Only states the records can hold. A paper a maker merely uploaded or declared reads as not checked.
const states: Record<string, string> = { checked: 'Checked', checking: 'Being checked', given: 'Not checked', expired: 'Expired', missing: 'Not checked', 'changes-requested': 'Changes requested', rejected: 'Rejected', 'not-found': 'Not found on the register' };
const mark = (status: string) => states[status] ?? 'Not checked';

type Scheme = { name: string; note: string; n: number };

/** One garment with its evidence laid out: where it was made, which papers were read, and how far each has been checked. */
export function Transparency({ schemes, answers }: { schemes: Scheme[]; answers: readonly (readonly [string, string])[] }) {
  const shop = useShop();
  const all = shop ? [...shop.featured, ...shop.collections.flatMap(c => c.products)] : [];
  // The product with the most evidence on file shows it at its fullest.
  const score = (p: Product) => p.evidence.length * 10 + p.claims.filter(c => c.status === 'checked').length;
  const product = all.reduce<Product | undefined>((b, p) => !b || score(p) > score(b) ? p : b, undefined);
  const photo = product && (product.photos[0] ?? { src: product.image, alt: product.imageAlt });
  const [pick, setPick] = useState(0);
  const max = Math.max(...schemes.map(s => s.n), 1);
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="proof">
      <div className="proof__main">
        <figure className="proof__photo">
          {photo ? <Pic className="proof__img" src={sized(photo, 1000)} srcSet={srcSet(photo)} sizes="(max-width: 899px) 100vw, 40vw" alt={photo.alt} from="left" drift={6} position="50% 28%" />
            : <div className="proof__img proof__wait" aria-hidden="true" />}
          {product && <figcaption><strong>{product.brandName}</strong> <span className="proof__name">{product.name}</span>{photo?.by ? <span>Photograph by {photo.by} on Unsplash</span> : null}</figcaption>}
        </figure>
        <Rise className="panel" delay={150}>
          {product ? <>
            <header className="panel__head">
              <p className="panel__eyebrow">The evidence for</p>
              <h3 className="panel__name">{product.name}</h3>
              <p className="panel__desc">{product.description}</p>
            </header>
            <dl className="panel__facts">
              <div><dt>Material</dt><dd>{product.material}</dd></div>
              {product.fibre && <div><dt>Fibre</dt><dd>{product.fibre}</dd></div>}
              {product.evidence[0] && <div className="wide"><dt>Manufacturer</dt><dd>{product.evidence[0].factoryName}</dd></div>}
              {product.evidence[0] && <div className="wide"><dt>Production location</dt><dd>{[product.evidence[0].siteName, product.claims.find(c => c.id === 'made' && c.status === 'checked')?.text.replace('Made in ', '')].filter(Boolean).join(', ')}</dd></div>}
            </dl>
            <h4 className="panel__h">Evidence behind this piece</h4>
            <ul className="panel__papers">
              {product.evidence.map((e, i) => (
                <Rise as="li" key={e.name + i} delay={300 + i * 90} className="paper" >
                  <span className="paper__name">{e.name}</span>
                  <span className="paper__scope">{e.scope}</span>
                  <span className="paper__status" data-status={e.status}>{mark(e.status)}</span>
                  <span className="paper__dates"><span>{e.checkedOn ? 'Checked ' + day(e.checkedOn) : 'Not checked yet'}</span>{e.validUntil ? <span>{e.status === 'expired' ? 'Expired ' : 'Valid to '}{day(e.validUntil)}</span> : null}</span>
                </Rise>
              ))}
            </ul>
            <ul className="panel__claims">
              {product.claims.map(c => (
                <li key={c.id}><span className="claim__mark" data-status={c.status} aria-hidden="true" /><span><strong>{c.text}</strong> <em>{claimLabels[c.status]}</em><small>{c.detail}</small></span></li>
              ))}
            </ul>
            <a className="link" href={'/shop/products/' + product.slug}>Read the full evidence</a>
          </> : <p className="panel__eyebrow">Loading the evidence</p>}
        </Rise>
      </div>

      <div className="schemes">
        <h3 className="h3">The schemes we read</h3>
        <ul className="schemes__wall">
          {schemes.map((s, i) => (
            <li key={s.name}>
              <button type="button" aria-pressed={pick === i} onClick={() => setPick(i)} onMouseEnter={() => setPick(i)} onFocus={() => setPick(i)}
                style={{ fontSize: `calc(clamp(1.7rem, 3.4vw, 3.6rem) * ${0.62 + 0.38 * (s.n / max)})` }}>
                {s.name}<sup>{s.n}</sup>
              </button>
            </li>
          ))}
        </ul>
        <p className="schemes__note" aria-live="polite"><strong>{schemes[pick].name}</strong> {schemes[pick].note}. Held by {schemes[pick].n} of the makers in the directory.</p>
      </div>

      <div className="faq" id="faq">
        <h3 className="h3">Plain answers</h3>
        <ul>
          {answers.map(([q, a], i) => (
            <li key={q} data-open={open === i || undefined}>
              <h4><button type="button" aria-expanded={open === i} aria-controls={'faq-' + i} onClick={() => setOpen(open === i ? null : i)}><span>{q}</span><i aria-hidden="true" /></button></h4>
              <div className="faq__panel" id={'faq-' + i} role="region" inert={open !== i}><div><p>{a}</p></div></div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
