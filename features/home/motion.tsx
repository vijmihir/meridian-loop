'use client';
// Motion for the public homepage. Same approach as the Quin marketing pages: the Web Animations API for entrances,
// one requestAnimationFrame scroll read per scene, and no animation library. Only transform, opacity and clip-path move.
import { useCallback, useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';

export const EXPO = 'cubic-bezier(.16,1,.3,1)';
export const IN_OUT = 'cubic-bezier(.77,0,.175,1)';
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function useMediaQuery(query: string, server = false) {
  const subscribe = useCallback((notify: () => void) => {
    const m = matchMedia(query);
    m.addEventListener('change', notify);
    return () => m.removeEventListener('change', notify);
  }, [query]);
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => server);
}
// Hydration starts as "reduced", so nothing is hidden before the real preference is known.
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)', true);

/** Calls draw(progress, rect) once per frame while the element is near the viewport. progress runs 0 to 1 while the
 *  element's top travels from the viewport top until its bottom reaches the viewport bottom (a pinned scene's length). */
export function useScroll<T extends HTMLElement>(draw: (p: number, rect: DOMRect, el: T) => void, enabled = true) {
  const ref = useRef<T>(null);
  const cb = useRef(draw);
  useEffect(() => { cb.current = draw; });
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let frame = 0;
    const run = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) return;
      cb.current(clamp(-r.top / Math.max(r.height - innerHeight, 1)), r, el);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(run); };
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    run();
    return () => { cancelAnimationFrame(frame); ro.disconnect(); removeEventListener('scroll', schedule); removeEventListener('resize', schedule); };
  }, [enabled]);
  return ref;
}

/** Runs once when the element first enters the viewport. Content stays visible if motion is reduced or scripts fail. */
function useOnce(play: (el: HTMLElement) => (() => void) | void, threshold = 0.2) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let stop: (() => void) | void;
    el.dataset.pending = '';
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      delete el.dataset.pending;
      stop = play(el);
    }, { threshold, rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.pending; stop?.(); };
  }, [reduced, threshold]);
  return ref;
}

/** A heading whose lines rise out of a mask one after another. Lines are given explicitly so the breaks are intentional. */
export function Lines({ lines, as: Tag = 'h2', className = '', delay = 0, id }: { lines: ReactNode[]; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; delay?: number; id?: string }) {
  const ref = useOnce((el) => {
    const a = [...el.querySelectorAll<HTMLElement>('.line > span')].map((s, i) =>
      s.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 1100, delay: delay + i * 70, easing: EXPO, fill: 'both' }));
    return () => a.forEach(x => x.cancel());
  });
  return <Tag ref={ref as never} id={id} className={'lines ' + className}>{lines.map((l, i) => <span className="line" key={i}><span>{l}</span></span>)}</Tag>;
}

/** Fades and lifts a block once. */
export function Rise({ children, className = '', delay = 0, as: Tag = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'li' | 'p' }) {
  const ref = useOnce((el) => {
    const a = el.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay, easing: EXPO, fill: 'both' });
    return () => a.cancel();
  });
  return <Tag ref={ref as never} className={'rise ' + className}>{children}</Tag>;
}

/** A photograph revealed through a clip-path mask while it settles from a slight zoom. With `drift`, it also moves
 *  against the scroll inside its frame. The three layers keep the reveal, the drift and the zoom from fighting over one transform. */
export function Pic({ src, alt, className = '', from = 'bottom', drift = 0, position, style, sizes, srcSet }: {
  src: string; alt: string; className?: string; from?: 'bottom' | 'left' | 'right'; drift?: number; position?: string; style?: CSSProperties; sizes?: string; srcSet?: string;
}) {
  const reduced = useReducedMotion();
  const clip = { bottom: 'inset(100% 0 0 0)', left: 'inset(0 100% 0 0)', right: 'inset(0 0 0 100%)' }[from];
  const ref = useOnce((el) => {
    const mask = el.firstElementChild as HTMLElement;
    const a = mask.animate([{ clipPath: clip }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1400, easing: IN_OUT, fill: 'both' });
    const b = el.querySelector('img')!.animate([{ transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 1800, easing: EXPO, fill: 'both' });
    // Once revealed the mask is cancelled, so the frame no longer holds a clip layer while the page scrolls.
    a.finished.then(() => a.cancel(), () => {});
    return () => { a.cancel(); b.cancel(); };
  }, 0.12);
  const scroll = useScroll<HTMLDivElement>((_p, r, el) => {
    const t = clamp((innerHeight - r.top) / (innerHeight + r.height));
    (el.querySelector('.pic__drift') as HTMLElement).style.transform = `translate3d(0, ${(t - 0.5) * -drift}%, 0) scale(${1 + drift / 50})`;
  }, drift > 0 && !reduced);
  return (
    <div ref={node => { (ref as { current: HTMLElement | null }).current = node; (scroll as { current: HTMLDivElement | null }).current = node; }} className={'pic ' + className} data-from={from} style={style}>
      <div className="pic__clip"><div className="pic__drift"><img src={src} srcSet={srcSet} alt={alt} sizes={sizes} loading="lazy" decoding="async" style={position ? { objectPosition: position } : undefined} /></div></div>
    </div>
  );
}

/** A statement whose words come up to full strength as it crosses the screen. The words are plain text, so it reads the same without motion. */
export function ScrollWords({ text, className = '' }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  const words = text.split(' ');
  const ref = useScroll<HTMLParagraphElement>((_p, r, el) => {
    const t = clamp((innerHeight * 0.88 - r.top) / (innerHeight * 0.5 + r.height * 0.5));
    el.querySelectorAll<HTMLElement>('span').forEach((w, i) => { w.style.opacity = String(0.16 + 0.84 * clamp(t * (words.length + 4) - i, 0, 1)); });
  }, !reduced);
  return <p ref={ref} className={'words ' + className}>{words.map((w, i) => <span key={i}>{w}{' '}</span>)}</p>;
}
