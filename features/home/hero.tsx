'use client';
import { useEffect, useRef, useState } from 'react';
import { EXPO, clamp, useReducedMotion } from './motion';

const SMOOTH = 'cubic-bezier(.65,0,.35,1)';
const HOLD = 3800; // The words stay up this long, then the film rises. Any scroll, key or tap skips ahead.

/** Opening sequence, after the Quin homepage: the name appears alone in the middle of the screen, slides into place as
 *  two lines arrive beside it, and then the film rises from a small rounded card to fill the screen.
 *  Without scripts, or with reduced motion, the film and the words are simply there. */
export function Hero() {
  const root = useRef<HTMLElement>(null), row = useRef<HTMLDivElement>(null), film = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();

  // The film file: a smaller one on phones. Set late so the page never waits on it.
  const load = () => {
    const v = video.current;
    if (v && !v.getAttribute('src')) v.src = innerWidth < 900 ? '/home/film-small.mp4' : '/home/film.mp4';
    return v;
  };

  useEffect(() => {
    const r = row.current, f = film.current, v = video.current;
    if (!r || !f || !v || reduced) return;
    const html = document.documentElement;
    // The page's first-paint script adds "intro" when motion is allowed. Without it the film is already showing.
    if (!html.classList.contains('intro')) { load()?.play().catch(() => {}); return; }
    const title = r.querySelector('h1') as HTMLElement;
    const lines = [...r.querySelectorAll<HTMLElement>('.hero__line')];
    const foot = f.querySelector('.hero__foot') as HTMLElement;
    let alive = true, leaving = false, timer = 0, fontTimer = 0, ox = 0, oy = 0;
    const anims: Animation[] = [];
    const skip = () => leave();
    const listen = (on: boolean) => (['wheel', 'touchmove', 'pointerdown', 'keydown'] as const).forEach(t => (on ? addEventListener : removeEventListener)(t, skip, { passive: true }));

    function leave(instant = false) {
      if (leaving || !alive) return;
      leaving = true; clearTimeout(timer); listen(false);
      f!.style.visibility = 'visible';
      load()?.play().catch(() => {});
      const ms = instant ? 0 : 1200;
      anims.push(r!.animate([{ opacity: 1, translate: `${ox}px ${oy}px` }, { opacity: 0, translate: `${ox}px ${oy - 160}px` }], { duration: ms, easing: SMOOTH, fill: 'forwards' }));
      const start = Math.max(innerHeight, f!.offsetHeight) + 48 - f!.offsetHeight * 0.375;
      const rise = f!.animate([{ transform: `translateY(${start}px) scale(.25)`, borderRadius: '48px' }, { transform: 'translateY(0) scale(1)', borderRadius: '0px' }], { duration: ms, easing: SMOOTH, fill: 'both' });
      anims.push(rise);
      rise.finished.then(() => { rise.cancel(); f!.style.visibility = 'visible'; }, () => {});
      anims.push(foot.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: instant ? 0 : 900, delay: instant ? 0 : 750, easing: EXPO, fill: 'both' }));
    }

    function begin() {
      if (!alive) return;
      html.dataset.heroReady = '1';
      load();
      if (scrollY > 40) { leave(true); return; }
      const bounds = [title, ...lines].map(el => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect(); });
      const left = Math.min(...bounds.map(b => b.left)), right = Math.max(...bounds.map(b => b.right));
      const top = Math.min(...bounds.map(b => b.top)), bottom = Math.max(...bounds.map(b => b.bottom));
      ox = innerWidth / 2 - (left + right) / 2; oy = innerHeight / 2 - (top + bottom) / 2;
      r!.style.translate = `${ox}px ${oy}px`; r!.style.visibility = 'visible';
      // The title starts in the exact middle of the screen, holds, then moves to its place beside the lines.
      const t = bounds[0], dx = innerWidth / 2 - (t.left + t.width / 2) - ox, dy = innerHeight / 2 - (t.top + t.height / 2) - oy;
      anims.push(title.animate([
        { offset: 0, opacity: 0, transform: `translate(${dx}px,${dy + 40}px)`, easing: EXPO },
        { offset: 0.33, opacity: 1, transform: `translate(${dx}px,${dy}px)`, easing: 'linear' },
        { offset: 0.58, opacity: 1, transform: `translate(${dx}px,${dy}px)`, easing: SMOOTH },
        { offset: 1, opacity: 1, transform: 'translate(0,0)' },
      ], { duration: 1720, fill: 'both' }));
      lines.forEach((l, i) => anims.push(l.animate([{ opacity: 0, transform: 'translateX(64px)' }, { opacity: 1, transform: 'translateX(0)' }], { delay: 1500 + i * 120, duration: 700, easing: EXPO, fill: 'both' })));
      timer = window.setTimeout(() => leave(), HOLD);
      listen(true);
    }

    fontTimer = window.setTimeout(begin, 700);
    document.fonts.ready.then(() => { clearTimeout(fontTimer); begin(); });
    return () => { alive = false; clearTimeout(timer); clearTimeout(fontTimer); listen(false); anims.forEach(a => a.cancel()); r.style.visibility = ''; r.style.translate = ''; f.style.visibility = ''; };
  }, [reduced]);

  // After the film is up it drifts slower than the page, and darkens as the next section arrives.
  useEffect(() => {
    const sec = root.current, f = film.current, v = video.current;
    if (!sec || !f || !v || reduced) return;
    const shade = f.querySelector('.hero__shade') as HTMLElement;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const top = -sec.getBoundingClientRect().top;
      if (top > innerHeight * 1.2) return;
      const away = Math.max(0, top - innerHeight * 0.25);
      f.style.translate = `0 ${away * 0.2}px`;
      shade.style.opacity = String(clamp(top / (innerHeight * 0.6)) * 0.7);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    draw();
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', schedule); removeEventListener('resize', schedule); f.style.translate = ''; shade.style.opacity = ''; };
  }, [reduced]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const on = () => setPlaying(true), off = () => setPlaying(false);
    v.addEventListener('play', on); v.addEventListener('pause', off);
    return () => { v.removeEventListener('play', on); v.removeEventListener('pause', off); };
  }, []);

  const toggle = () => { const v = load(); if (!v) return; if (v.paused) v.play().catch(() => {}); else v.pause(); };

  return (
    <section ref={root} className="hero" id="top" data-tone="dark" aria-labelledby="hero-title">
      <div className="hero__intro" ref={row}>
        <h1 id="hero-title" className="hero__title">Meridian Loop</h1>
        <p className="hero__sub"><span className="hero__line">Where clothes are sourced.</span><span className="hero__line">Where clothes are found.</span></p>
      </div>
      <div className="hero__pin">
        <div className="hero__film" ref={film}>
          <video ref={video} muted loop playsInline preload="none" poster="/home/poster.webp" aria-label="A short fashion film: cloth, yarn and hands at work" />
          <div className="hero__shade" />
          <div className="hero__foot">
            <p className="hero__caption">Fashion you can trace, from the first thread to the last stitch.</p>
            <div className="hero__cta">
              <a className="btn btn--light" href="/shop">Shop fashion</a>
              <a className="btn btn--ghost" href="/app.html">Source with the assistant</a>
            </div>
            <button className="hero__play" type="button" onClick={toggle} aria-pressed={playing} aria-label={playing ? 'Pause the film' : 'Play the film'}>
              <svg viewBox="0 0 16 16" aria-hidden="true">{playing ? <path d="M5 3v10M11 3v10" /> : <path d="M5 3.2v9.6L13 8z" />}</svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
