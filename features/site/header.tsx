import { figures } from './figures';
import { Mark, hands } from './parts';

const tools = [
  { name: 'Assistant', note: 'Ask for a manufacturer in plain words', href: '/app.html', image: '/editorial/weaves.jpg', alt: 'Rolls of handwoven striped cotton' },
  { name: 'Directory', note: figures.makers + ' manufacturers and ' + figures.brands + ' brands, on a map', href: '/app.html#/directory', image: '/editorial/yarn.jpg', alt: 'Cones of yarn in soft colours' },
  { name: 'List your company', note: 'Searchable as soon as you send it', href: '/app.html#/join', image: hands(960), alt: 'Hands drawing red threads at a loom' },
];
const sections = [['Steps', '#how'], ['Makers', '#makers'], ['Brands', '#brands'], ['Questions', '#faq']];

// One header for the landing page, the directories and the shop. Below 1024 px the tabs move into the menu,
// so Shop also stands beside the menu button.
export function Header({ at }: { at?: 'home' | 'shop' }) {
  const page = at === 'home' ? '' : '/', shop = { href: '/shop', 'aria-current': at === 'shop' ? 'page' as const : undefined };
  return <header className="nav"><div className="wrap nav__bar">
    <a className="skip-link" href="#top">Skip to content</a>
    <a className="nav__logo" href={page || '#top'}><Mark />Meridian Loop</a>
    <nav className="nav__links" aria-label="Main">
      <div className="nav__item">
        <a className="nav__link" href={page + '#how'}>Tools <svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
        <div className="nav__menu">
          <div className="wrap grid">{tools.map(tool => <a key={tool.name} className="menu-card span-4" href={tool.href}>
            <div className="panel"><img className="frame__img" src={tool.image} alt={tool.alt} loading="lazy" /></div>
            <span className="t-card">{tool.name}</span><span className="t-small muted">{tool.note}</span></a>)}</div>
          <p className="wrap nav__portals t-small"><span className="muted">Sign in to a demo portal</span><a href="/brand/login">Brand portal</a><a href="/factory/login">Factory portal</a></p>
        </div>
      </div>
      <div className="nav__item"><a className="nav__link" {...shop}>Shop</a></div>
      {sections.map(([name, id]) => <div className="nav__item" key={id}><a className="nav__link" href={page + id}>{name}</a></div>)}
    </nav>
    <a className="nav__link nav__shop" {...shop}>Shop</a>
    <div className="nav__actions"><a className="btn btn--primary" href="/app.html">Ask the assistant</a></div>
    <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
    </button>
  </div></header>;
}
