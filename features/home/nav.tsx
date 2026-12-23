'use client';
import { useEffect, useRef, useState } from 'react';

const links = [['Shop', '/shop'], ['Brands', '#brands'], ['Makers', '#makers'], ['Technology', '#how'], ['Transparency', '#evidence']] as const;

/** Fixed header. It turns light or dark with whichever section sits under it, and below 900px the links move into a full-screen menu. */
export function Nav() {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    // A thin strip at the top of the screen: the section crossing it decides the header's colour.
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) el.dataset.tone = (e.target as HTMLElement).dataset.tone;
    }, { rootMargin: '0px 0px -96% 0px' });
    document.querySelectorAll('[data-tone]').forEach(s => s !== el && io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', esc);
    return () => { removeEventListener('keydown', esc); document.documentElement.classList.remove('menu-open'); };
  }, [open]);

  return (
    <header ref={bar} className="nav" data-tone="dark" data-open={open || undefined}>
      <a className="skip" href="#main">Skip to content</a>
      <a className="nav__logo" href="#top" onClick={() => setOpen(false)}>Meridian Loop</a>
      <nav className="nav__links" aria-label="Main">
        {links.map(([name, href]) => <a key={name} href={href}>{name}</a>)}
      </nav>
      <a className="btn btn--solid nav__cta" href="/app.html">Ask the assistant</a>
      <a className="nav__shop" href="/shop">Shop</a>
      <button className="nav__toggle" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        <span className="nav__bars" aria-hidden="true"><i /><i /></span>
        <span className="sr">{open ? 'Close menu' : 'Menu'}</span>
      </button>
      <div className="menu" id="menu" inert={!open}>
        <nav aria-label="Menu">
          {[...links, ['Ask the assistant', '/app.html']].map(([name, href], i) => <a key={name} href={href} style={{ ['--i' as string]: i }} onClick={() => setOpen(false)}>{name}</a>)}
        </nav>
      </div>
    </header>
  );
}
