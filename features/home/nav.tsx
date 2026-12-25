'use client';
import { useEffect, useRef, useState } from 'react';

const links = [['Shop', '/shop'], ['Brands', '#brands'], ['Makers', '#makers'], ['Technology', '#how'], ['Transparency', '#evidence']] as const;

/** Fixed header. It turns light or dark with whichever section sits under it, and below 900px the links move into a full-screen menu.
 *  Away from the homepage (`at`) it starts light, and the section links lead back there. */
export function Nav({ at }: { at?: 'shop' | 'assistant' | 'site' }) {
  const to = (href: string) => !at ? href : href.startsWith('#') ? '/' + href : href === '/app.html' ? '/app.html#/' : href;
  const current = (href: string) => href === (at === 'shop' ? '/shop' : at === 'assistant' ? '/app.html' : '') ? 'page' as const : undefined;
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null), toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    // A thin strip at the top of the screen: the section that came into it last decides the header's colour. When that one leaves, the one still there does.
    const under = new Set<Element>();
    const io = new IntersectionObserver(entries => {
      for (const e of entries) { under.delete(e.target); if (e.isIntersecting) under.add(e.target); }
      const now = [...under].at(-1);
      if (now) el.dataset.tone = (now as HTMLElement).dataset.tone;
    }, { rootMargin: '0px 0px -96% 0px' });
    document.querySelectorAll('[data-tone]').forEach(s => s !== el && io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    const away = (e: MouseEvent) => { if (e.target === document.body) setOpen(false); };
    addEventListener('keydown', esc); addEventListener('click', away);
    return () => { removeEventListener('keydown', esc); removeEventListener('click', away); document.documentElement.classList.remove('menu-open'); };
  }, [open]);

  return (
    <header ref={bar} className="nav" data-tone={at ? 'light' : 'dark'} data-open={open || undefined}
      onBlur={e => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <a className="skip" href="#main">Skip to content</a>
      <a className="nav__logo" href={at ? '/' : '#top'} onClick={() => setOpen(false)}>Meridian Loop</a>
      <nav className="nav__links" aria-label="Main">
        {links.map(([name, href]) => <a key={name} href={to(href)} aria-current={current(href)}>{name}</a>)}
      </nav>
      <a className="btn btn--solid nav__cta" href={to('/app.html')} aria-current={current('/app.html')}>Ask the assistant</a>
      <a className="nav__shop" href="/shop" aria-current={current('/shop')}>Shop</a>
      <button ref={toggle} className="nav__toggle" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        <span className="nav__bars" aria-hidden="true"><i /><i /></span>
        <span className="sr">{open ? 'Close menu' : 'Menu'}</span>
      </button>
      <div className="menu" id="menu" inert={!open}>
        <nav aria-label="Menu">
          {[...links, ['Ask the assistant', '/app.html']].map(([name, href], i) => <a key={name} href={to(href)} aria-current={current(href)} style={{ ['--i' as string]: i }} onClick={() => setOpen(false)}>{name}</a>)}
        </nav>
      </div>
    </header>
  );
}
