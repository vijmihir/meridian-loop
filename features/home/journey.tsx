'use client';
// One continuous story in five stages. On a wide screen the frame stays put while scroll moves a single number, the step
// (--ph) of the stage that is on show; CSS turns that number into the motion. On a phone, or with reduced motion, the
// stages are stacked and built from the same markup: a phone reveals each once, reduced motion shows the finished state.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { clamp, useMediaQuery, useReducedMotion, useScroll } from './motion';

export type JourneyStage = { key: string; label: string; title: string; text: string; short: string; note: string; phases: number; length: number; scene: ReactNode };

export function Journey({ stages }: { stages: JourneyStage[] }) {
  const reduced = useReducedMotion();
  const wide = useMediaQuery('(min-width: 1000px) and (min-height: 600px)');
  const pinned = wide && !reduced;
  // Narrow or short screens get one stage at a time, moved by buttons, steps and swipes.
  const carousel = !wide;
  const [cur, setCur] = useState(0);
  const touch = useRef<[number, number] | null>(null);
  const total = stages.reduce((n, s) => n + s.length, 0);
  const starts = stages.map((_, i) => stages.slice(0, i).reduce((n, s) => n + s.length, 0));

  const ref = useScroll<HTMLDivElement>((p, rect, root) => {
    const begun = rect.top < innerHeight * 0.4;
    const pos = p * total;
    const found = stages.findIndex((s, i) => pos < starts[i] + s.length);
    const now = found < 0 ? stages.length - 1 : found;
    const local = clamp((pos - starts[now]) / stages[now].length);
    root.querySelectorAll<HTMLElement>('.jstage').forEach((a, i) => {
      const s = stages[i];
      const state = !begun ? 'future' : i === now ? 'active' : i < now ? 'past' : 'future';
      const ph = String(!begun ? 0 : i === now ? Math.min(s.phases, Math.floor(local * s.phases) + 1) : i < now ? s.phases : 0);
      if (a.dataset.state !== state) a.dataset.state = state;
      if (a.style.getPropertyValue('--ph') !== ph) a.style.setProperty('--ph', ph);
    });
    root.querySelectorAll<HTMLElement>('.jbar button').forEach((b, i) => {
      const fill = !begun ? 0 : i < now ? 1 : i === now ? local : 0;
      (b.firstElementChild as HTMLElement).style.transform = `scaleX(${fill})`;
      if (begun && i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }, pinned);

  // Stacked with motion: each stage waits at its first step and is built once when it reaches the middle of the screen.
  useEffect(() => {
    const root = ref.current;
    if (!root || pinned || carousel) return;
    const items = [...root.querySelectorAll<HTMLElement>('.jstage')];
    items.forEach(a => { delete a.dataset.state; a.style.setProperty('--ph', a.dataset.max!); });
    if (reduced) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      (e.target as HTMLElement).style.setProperty('--ph', (e.target as HTMLElement).dataset.max!);
      io.unobserve(e.target);
    }), { threshold: 0.3 });
    items.forEach(a => { if (a.getBoundingClientRect().top > innerHeight * 0.85) { a.style.setProperty('--ph', '0'); io.observe(a); } });
    return () => io.disconnect();
  }, [pinned, carousel, reduced, ref]);

  // Carousel: show the current stage and build it up again each time it arrives.
  useEffect(() => {
    const root = ref.current;
    if (!root || !carousel) return;
    const items = [...root.querySelectorAll<HTMLElement>('.jstage')];
    let a = 0, b = 0;
    items.forEach((el, i) => {
      el.dataset.state = i === cur ? 'active' : i < cur ? 'past' : 'future';
      el.inert = i !== cur;
      el.setAttribute('aria-hidden', i === cur ? 'false' : 'true');
      if (i !== cur) { el.style.setProperty('--ph', '0'); return; }
      if (reduced) { el.style.setProperty('--ph', el.dataset.max!); return; }
      el.style.setProperty('--ph', '0');
      a = requestAnimationFrame(() => { b = requestAnimationFrame(() => el.style.setProperty('--ph', el.dataset.max!)); });
    });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, [carousel, cur, reduced, ref]);

  const to = (i: number, fromTouch = false) => {
    const n = clamp(i, 0, stages.length - 1);
    if (n === cur) return;
    setCur(n);
    // Keep the controls in view when the stage above them was scrolled past.
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    if (top < 56 && !fromTouch) scrollTo({ top: scrollY + top - 64, behavior: reduced ? 'auto' : 'smooth' });
  };

  // Short windows (laptops, browser chrome, zoom): shrink each scene to the room its plate has, so nothing is cut off.
  useEffect(() => {
    const root = ref.current;
    if (!root || !pinned) return;
    const fit = () => root.querySelectorAll<HTMLElement>('.jplate').forEach(plate => {
      const scene = plate.querySelector<HTMLElement>(':scope > [data-fit]');
      if (!scene) return;
      scene.style.zoom = '1';
      const cs = getComputedStyle(plate);
      const room = plate.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      scene.style.zoom = String(clamp(room / scene.getBoundingClientRect().height, 0.55, 1));
    });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    document.fonts?.ready.then(fit);
    return () => { ro.disconnect(); root.querySelectorAll<HTMLElement>('[data-fit]').forEach(e => { e.style.zoom = ''; }); };
  }, [pinned, ref]);

  const go = (i: number) => {
    const root = ref.current;
    if (!root) return;
    const run = root.offsetHeight - innerHeight;
    scrollTo({ top: root.getBoundingClientRect().top + scrollY + (starts[i] + stages[i].length * 0.04) / total * run, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div ref={ref} className={'journey' + (pinned ? ' journey--pinned' : '') + (carousel ? ' journey--carousel' : '')} style={pinned ? { height: `calc(${total}vh + 100svh)` } : undefined}
      {...(carousel ? { role: 'region', 'aria-roledescription': 'carousel', 'aria-label': 'From the first thread to the finished piece' } : {})}>
      <div className="journey__frame"
        onTouchStart={carousel ? e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; } : undefined}
        onTouchEnd={carousel ? e => {
          const t = touch.current; touch.current = null;
          if (!t) return;
          const dx = e.changedTouches[0].clientX - t[0], dy = e.changedTouches[0].clientY - t[1];
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) to(cur + (dx < 0 ? 1 : -1), true);
        } : undefined}>
        {carousel && (
          <div className="jctl" onKeyDown={e => { if (e.key === 'ArrowRight') to(cur + 1); if (e.key === 'ArrowLeft') to(cur - 1); }}>
            <button type="button" className="jctl__arrow" aria-label="Previous stage" disabled={cur === 0} onClick={() => to(cur - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg></button>
            <ol className="jctl__steps">
              {stages.map((s, i) => (
                <li key={s.key}><button type="button" aria-label={`Stage ${i + 1} of ${stages.length}: ${s.label}`} aria-current={i === cur ? 'step' : undefined} onClick={() => to(i)}><span>{i + 1}</span></button></li>
              ))}
            </ol>
            <button type="button" className="jctl__arrow" aria-label="Next stage" disabled={cur === stages.length - 1} onClick={() => to(cur + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></button>
            <p className="jctl__now" aria-live="polite"><b>{String(cur + 1).padStart(2, '0')}</b> / {String(stages.length).padStart(2, '0')} · {stages[cur].label}</p>
          </div>
        )}
        {stages.map((s, i) => (
          <article key={s.key} className="jstage" data-max={s.phases} data-key={s.key} aria-labelledby={'j-' + s.key} style={{ ['--ph' as string]: s.phases } as CSSProperties}>
            <div className="jcopy">
              <p className="jcopy__stage">Stage {String(i + 1).padStart(2, '0')} <span>{s.label}</span></p>
              <h3 id={'j-' + s.key} className="jcopy__title">{s.title}</h3>
              <p className="jcopy__text">{s.text}</p>
              <p className="jcopy__short">{s.short}</p>
              <p className="jcopy__note">{s.note}</p>
            </div>
            <div className="jplate"><p className="jplate__no" aria-hidden="true"><b>{String(i + 1).padStart(2, '0')}</b> / {String(stages.length).padStart(2, '0')}</p>{s.scene}</div>
          </article>
        ))}
        <nav className="jbar" aria-label="Story stages">
          {stages.map((s, i) => (
            <button key={s.key} type="button" onClick={() => go(i)}><i /><span><b>{String(i + 1).padStart(2, '0')}</b> {s.label}</span></button>
          ))}
        </nav>
      </div>
    </div>
  );
}
