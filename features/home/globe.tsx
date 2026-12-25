'use client';
import { useEffect, useRef, useState } from 'react';

export type GlobeCountry = { name: string; n: number; cities: string[] };
export type GlobePlace = { city: string; country: string; lat: number; lon: number; n: number };

const EASE = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const wrap = (d: number) => ((d + 540) % 360) - 180;

type Api = { select(name: string | null): void; hover(name: string | null): void };

/**
 * The makers on a globe. Countries and places come from the manufacturer records; the geography (borders) is the open
 * world-atlas data, loaded only when the section is near the screen. One canvas, one animation loop that runs only while
 * the globe is on screen, no dragging (so a finger can still scroll the page), and the same list of countries as buttons
 * underneath for anyone who cannot use a pointer.
 */
export function Globe({ countries, places }: { countries: GlobeCountry[]; places: GlobePlace[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const api = useRef<Api>({ select: () => {}, hover: () => {} });
  const [ready, setReady] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const byName = new Map(countries.map(c => [c.name, c]));
  const focus = shown ? byName.get(shown) : undefined;

  useEffect(() => {
    const box = stage.current, cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!box || !cv || !ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dead = false, raf = 0, visible = false, started = false;
    let size = 0, dpr = 1, last = 0, t0 = 0;
    const S = { cx: 96, cy: 18, hover: null as string | null, sel: null as string | null, interacted: false, tip: null as null | { x: number; y: number }, shown: null as string | null };
    const glow = new Map<string, number>();
    let frame = () => {};
    const request = () => { if (!raf && visible && !dead) raf = requestAnimationFrame(() => { raf = 0; frame(); }); };

    const setup = async () => {
      const [d3, tj, world] = await Promise.all([import('d3-geo'), import('topojson-client'), import('world-atlas/countries-110m.json')]);
      if (dead) return;
      const topo = (world as { default?: unknown }).default ?? world;
      const all = tj.feature(topo, (topo as { objects: { countries: unknown } }).objects.countries).features as { properties: { name: string } }[];
      const rep = all.filter(f => byName.has(f.properties.name));
      const names = rep.map(f => f.properties.name);
      const centre = new Map(rep.map(f => [f.properties.name, d3.geoCentroid(f) as [number, number]]));
      const proj = d3.geoOrthographic().clipAngle(90).precision(0.5);
      const path = d3.geoPath(proj, ctx);
      const grat = d3.geoGraticule().step([15, 15])();

      // Markers, and arcs between each country's busiest city: neighbours by longitude, and a few from India outward.
      const main = new Map<string, GlobePlace>();
      for (const p of places) if (!main.has(p.country) || main.get(p.country)!.n < p.n) main.set(p.country, p);
      const hubs = [...main.values()].sort((a, b) => a.lon - b.lon);
      const pairs: [GlobePlace, GlobePlace][] = hubs.slice(1).map((h, i) => [hubs[i], h]);
      const india = main.get('India');
      if (india) for (const to of ['Vietnam', 'Indonesia', 'China', 'Japan']) { const t = main.get(to); if (t) pairs.push([india, t]); }
      const arcs = pairs.map(([a, b]) => {
        const f = d3.geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
        const lift = 0.07 + 0.09 * (d3.geoDistance([a.lon, a.lat], [b.lon, b.lat]) / Math.PI);
        return { pts: Array.from({ length: 41 }, (_, i) => f(i / 40) as [number, number]), lift };
      });

      const resize = () => {
        size = box.clientWidth; dpr = Math.min(devicePixelRatio || 1, 2);
        cv.width = Math.round(size * dpr); cv.height = Math.round(size * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      const ro = new ResizeObserver(() => { resize(); request(); });
      ro.observe(box);

      const rotate = () => proj.translate([size / 2, size / 2]).scale(size * 0.43).rotate([-S.cx, -S.cy]);
      const R = () => size * 0.43;

      frame = () => {
        const now = performance.now();
        const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
        const el = reduced ? 1e6 : now - t0;
        // Where the globe wants to face: the chosen country, or a slow sweep either side of Asia.
        const c = S.sel ? centre.get(S.sel)! : null;
        const tx = c ? c[0] : 96 + (reduced ? 0 : 52 * Math.sin(((now - t0) / 1000) * Math.PI * 2 / 64));
        const ty = c ? c[1] * 0.8 : 18;
        if (reduced) { S.cx = tx; S.cy = ty; } else {
          const k = 1 - Math.exp(-dt * (c ? 2.6 : 1.6));
          S.cx = wrap(S.cx + wrap(tx - S.cx) * k); S.cy += (ty - S.cy) * k;
        }
        names.forEach(n => {
          const goal = S.sel === n ? 1 : S.hover === n ? 0.72 : 0.3;
          const g = glow.get(n) ?? goal;
          const next = reduced ? goal : g + (goal - g) * (1 - Math.exp(-dt * 7));
          glow.set(n, next);
        });
        rotate();
        const r = R(), mid = size / 2;
        ctx.clearRect(0, 0, size, size);

        // Atmosphere, then the sphere lit from the upper left.
        const air = ctx.createRadialGradient(mid, mid, r * 0.98, mid, mid, r * 1.18);
        air.addColorStop(0, 'rgba(222,190,150,.18)'); air.addColorStop(1, 'rgba(222,190,150,0)');
        ctx.fillStyle = air; ctx.beginPath(); ctx.arc(mid, mid, r * 1.18, 0, Math.PI * 2); ctx.fill();
        const body = ctx.createRadialGradient(mid - r * 0.3, mid - r * 0.34, r * 0.1, mid, mid, r * 1.05);
        body.addColorStop(0, '#4b4137'); body.addColorStop(0.55, '#2a2420'); body.addColorStop(1, '#15110e');
        ctx.fillStyle = body; ctx.beginPath(); ctx.arc(mid, mid, r, 0, Math.PI * 2); ctx.fill();

        const gr = EASE(clamp((el - 150) / 1300)), land = EASE(clamp((el - 450) / 1200));
        ctx.lineWidth = 0.6; ctx.strokeStyle = `rgba(243,238,231,${0.13 * gr})`;
        ctx.beginPath(); path(grat); ctx.stroke();
        ctx.fillStyle = `rgba(243,238,231,${0.075 * land})`; ctx.strokeStyle = `rgba(243,238,231,${0.22 * land})`; ctx.lineWidth = 0.5;
        ctx.beginPath(); for (const f of all) path(f); ctx.fill(); ctx.stroke();

        // The countries we have makers in, coming up one after another.
        rep.forEach((f, i) => {
          const n = f.properties.name, rv = EASE(clamp((el - 1100 - i * 110) / 700));
          const g = (glow.get(n) ?? 0.3) * rv;
         
          if (g <= 0.01) return;
          ctx.fillStyle = `rgba(190,142,88,${0.2 + 0.55 * g})`; ctx.strokeStyle = `rgba(236,204,162,${0.25 + 0.6 * g})`; ctx.lineWidth = 0.6 + 0.6 * g;
          ctx.beginPath(); path(f); ctx.fill(); ctx.stroke();
        });

        // Limb darkening and a rim, so the sphere has depth.
        const limb = ctx.createRadialGradient(mid, mid, r * 0.6, mid, mid, r);
        limb.addColorStop(0, 'rgba(10,8,6,0)'); limb.addColorStop(1, 'rgba(10,8,6,.5)');
        ctx.fillStyle = limb; ctx.beginPath(); ctx.arc(mid, mid, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(243,238,231,.26)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(mid, mid, r, 0, Math.PI * 2); ctx.stroke();

        // Arcs between makers: drawn in, then a small light travels each one.
        const lift = (p: [number, number], l: number) => {
          const q = proj(p) as [number, number] | null;
          return q ? [mid + (q[0] - mid) * (1 + l), mid + (q[1] - mid) * (1 + l)] : null;
        };
        arcs.forEach((a, k) => {
          const ap = EASE(clamp((el - 2200 - k * 120) / 1400));
          if (ap <= 0) return;
          const upto = Math.floor(a.pts.length * ap);
          ctx.strokeStyle = 'rgba(226,190,140,.7)'; ctx.lineWidth = 1; ctx.beginPath();
          let pen = false;
          for (let i = 0; i < upto; i++) {
            const q = lift(a.pts[i], Math.sin((i / (a.pts.length - 1)) * Math.PI) * a.lift);
            if (!q) { pen = false; continue; }
            if (pen) ctx.lineTo(q[0], q[1]); else { ctx.moveTo(q[0], q[1]); pen = true; }
          }
          ctx.stroke();
          if (ap >= 1 && !reduced) {
            const u = ((now / 1000) * 0.09 + k * 0.137) % 1;
            const q = lift(a.pts[Math.round(u * 40)], Math.sin(u * Math.PI) * a.lift);
            if (q) { ctx.fillStyle = 'rgba(246,226,190,.95)'; ctx.shadowColor = 'rgba(226,190,140,.9)'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(q[0], q[1], 1.6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; }
          }
        });

        // Maker cities.
        places.forEach((p, j) => {
          const q = proj([p.lon, p.lat]) as [number, number] | null;
          const mv = EASE(clamp((el - 1500 - j * 35) / 450));
          if (!q || mv <= 0) return;
          const on = S.sel === p.country;
          const rad = (2 + Math.sqrt(p.n) * 0.7) * mv;
          if (on && !reduced) {
            const ph = ((now / 1000) * 0.7 + j * 0.11) % 1;
            ctx.strokeStyle = `rgba(226,190,140,${0.55 * (1 - ph)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(q[0], q[1], rad + ph * 11, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.fillStyle = on ? '#f3d9a8' : '#d2c27c'; ctx.shadowColor = 'rgba(226,190,140,.85)'; ctx.shadowBlur = on ? 10 : 5;
          ctx.beginPath(); ctx.arc(q[0], q[1], rad, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        });

        // The small panel follows the country it describes.
        const t = tip.current, name = S.shown;
        if (t) {
          const cc = name ? centre.get(name) : null;
          const q = cc ? (proj(cc) as [number, number] | null) : null;
          if (q) {
            const w = t.offsetWidth, h = t.offsetHeight;
            // Sits to the lower left, over open sea for most of Asia, so the country itself stays in view.
            const gx = clamp(q[0] - w - 26, 8, size - w - 8), gy = clamp(q[1] + 22, 8, size - h - 8);
            const k = S.tip && !reduced ? 1 - Math.exp(-dt * 10) : 1;
            S.tip = { x: S.tip ? S.tip.x + (gx - S.tip.x) * k : gx, y: S.tip ? S.tip.y + (gy - S.tip.y) * k : gy };
            t.style.transform = `translate3d(${S.tip.x}px, ${S.tip.y}px, 0)`;
            t.dataset.hidden = '0';
          } else t.dataset.hidden = '1';
        }

        // Without motion the loop idles; with motion it runs while the globe is on screen.
        if (!reduced) request();
      };

      const hit = (e: PointerEvent | MouseEvent) => {
        const b = cv.getBoundingClientRect();
        rotate();
        const ll = proj.invert?.([e.clientX - b.left, e.clientY - b.top]) as [number, number] | null;
        if (!ll || !Number.isFinite(ll[0])) return null;
        return rep.find(f => d3.geoContains(f, ll))?.properties.name ?? null;
      };
      const setShownName = () => { const n = S.hover ?? S.sel; if (n !== S.shown) { S.shown = n; if (!n) S.tip = null; setShown(n); } };
      api.current = {
        select(name) { S.interacted = true; S.sel = S.sel === name ? null : name; setSel(S.sel); setShownName(); request(); },
        hover(name) { S.hover = name; setShownName(); request(); },
      };
      const move = (e: PointerEvent) => { if (e.pointerType === 'touch') return; const n = hit(e); if (n !== S.hover) { S.hover = n; cv.style.cursor = n ? 'pointer' : ''; setShownName(); request(); } };
      const leave = () => { if (S.hover) { S.hover = null; cv.style.cursor = ''; setShownName(); request(); } };
      const click = (e: MouseEvent) => { const n = hit(e); if (n) api.current.select(n); };
      cv.addEventListener('pointermove', move); cv.addEventListener('pointerleave', leave); cv.addEventListener('click', click);

      // Start the sequence the first time the globe is properly on screen; run only while it is.
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting && !document.hidden;
        if (visible && !started) {
          started = true; t0 = performance.now(); setReady(true);
          // After the arcs have drawn, point at the largest country unless the visitor has already chosen one.
          const first = [...countries].sort((a, b) => b.n - a.n)[0]?.name;
          setTimeout(() => { if (!dead && !S.interacted && first) api.current.select(first); S.interacted = false; }, reduced ? 0 : 4300);
        }
        if (visible) { last = 0; request(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; }
      }, { threshold: 0.2 });
      io.observe(box);
      const vis = () => { visible = !document.hidden && box.getBoundingClientRect().bottom > 0 && box.getBoundingClientRect().top < innerHeight; if (visible) { last = 0; request(); } };
      document.addEventListener('visibilitychange', vis);
      cleanup = () => { ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerleave', leave); cv.removeEventListener('click', click); };
    };
    let cleanup = () => {};
    setup().catch(() => {});
    return () => { dead = true; if (raf) cancelAnimationFrame(raf); cleanup(); };
  }, []);

  return (
    <div className="globe">
      <div className="globe__stage" ref={stage} data-ready={ready || undefined}>
        <span className="globe__ring" aria-hidden="true" />
        <canvas ref={canvas} className="globe__canvas" role="img"
          aria-label={`A globe showing manufacturers in ${countries.length} countries across Asia. The list below has the same information.`} />
        <div className="globe__tip" ref={tip} role="status" aria-live="polite" data-hidden="1">
          {focus && <div key={focus.name} className="globe__tipin">
            <strong>{focus.name}</strong>
            <span>{focus.n} {focus.n === 1 ? 'manufacturer' : 'manufacturers'}</span>
            <small>{focus.cities.slice(0, 3).join(', ')}{focus.cities.length > 3 ? ' and ' + (focus.cities.length - 3) + ' more' : ''}</small>
          </div>}
        </div>
      </div>
      <ul className="globe__index" aria-label="Countries with manufacturers">
        {countries.map(c => (
          <li key={c.name}>
            <button type="button" aria-pressed={sel === c.name} onClick={() => api.current.select(c.name)}
              onMouseEnter={() => api.current.hover(c.name)} onMouseLeave={() => api.current.hover(null)} onFocus={() => api.current.hover(c.name)} onBlur={() => api.current.hover(null)}>
              {c.name}<i>{c.n}</i>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
