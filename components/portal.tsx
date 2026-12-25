'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { api } from '../shared/http';

const spaces = {
  brand: { title: 'Brand workspace', role: 'brand', desk: true, start: '/brand/dashboard', nav: [['Dashboard','/brand/dashboard'],['Find a factory','/brand/find-factory'],['Requests','/brand/requests'],['Quotes','/brand/quotes'],['Products','/brand/products'],['Profile','/brand/profile']] },
  factory: { title: 'Factory workspace', role: 'maker', desk: true, start: '/factory/dashboard', nav: [['Dashboard','/factory/dashboard'],['Requests','/factory/requests'],['Quotes','/factory/quotes'],['Sites','/factory/sites'],['Certificates','/factory/certificates'],['My page','/factory/my-page'],['Profile','/factory/profile']] },
  staff: { title: 'Staff workspace', role: 'team', desk: false, start: '/staff', nav: [['Certificate review','/staff']] },
  shop: { title: 'The shop', role: null, desk: false, start: '/shop', nav: [['Discover','/shop'],['Brands','/shop/brands'],['Products','/shop/products']] },
} as const;
type Area = keyof typeof spaces;
type PrivateArea = Exclude<Area, 'shop'>;
type Account = { id: string; name: string; city?: string };
type Session = { user: (Account & { role: string }) | null };
type Accounts = { brands: Account[]; makers: Account[]; team: Account };

export function PortalShell({ area, children }: { area: Area; children: ReactNode }) {
  const route = usePathname() || '';
  const activeRoute = area === 'brand' && /^\/brand\/(matches|compare|factories)(\/|$)/.test(route)
    ? '/brand/find-factory'
    : route;
  const router = useRouter();
  const space = spaces[area];
  const [session,setSession] = useState<Session>();
  const [error,setError] = useState('');
  useEffect(() => {
    if (area === 'shop') return;
    let active = true;
    api<Session>('/session').then(value => {
      if (!active) return;
      setSession(value);
      if (value.user?.role !== space.role) router.replace('/' + area + '/login');
    }).catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [area, router, route, space.role]);
  // The work area scrolls on wide screens, so a new page starts at its top.
  useEffect(() => { document.getElementById('workspace')?.scrollTo(0, 0); }, [route]);
  async function signOut() {
    try { await api('/session',{ method:'DELETE' }); setSession({user:null}); router.replace('/' + area + '/login'); }
    catch(err) { setError((err as Error).message); }
  }
  return <div className={'portal portal-' + area + (space.desk ? ' portal-desk' : '')}><a className="skip" href="#workspace">Skip to content</a>
    <header className="portal-top"><Link className="portal-brand" href="/">Meridian Loop</Link><span>{space.title}</span>
      {session?.user?.role===space.role && session?.user && <button className="text-button" onClick={signOut}>Sign out</button>}
    </header>
    <div className="portal-body"><nav className="portal-nav" aria-label={space.title}>{space.nav.map(([label,href]) =>
      <Link key={href} href={href} aria-current={activeRoute===href || (href!==space.start && activeRoute.startsWith(href+'/'))?'page':undefined}>{label}</Link>)}</nav>
      <main id="workspace" tabIndex={-1}>
        {error && <p className="notice" role="alert">{error}</p>}
        {area === 'shop' || session?.user?.role === space.role ? children : !error && <p role="status">Opening {space.title.toLowerCase()}…</p>}
      </main></div>
    <footer className="portal-foot">Meridian Loop <Link href="/app.html">Marketplace assistant</Link></footer>
  </div>;
}

// `aside`, `heading` and `lead` let one workspace dress its sign-in differently. Without them every workspace looks and reads as before.
export function DemoLogin({ area, aside, heading, lead }: { area: PrivateArea; aside?: ReactNode; heading?: string; lead?: string }) {
  const router = useRouter();
  const space = spaces[area];
  const [accounts,setAccounts] = useState<Account[]>([]);
  const [id,setId] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  useEffect(() => {
    let active = true;
    api<Accounts>('/demo-accounts').then(data => {
      if (!active) return;
      const options = area==='brand' ? data.brands : area==='factory' ? data.makers : [data.team];
      setAccounts(options);
      setId(area==='brand' ? 'harbour-thread' : area==='factory' ? 'kaveri-organic-knits' : 'team');
    }).catch(err => { if (active) setError(err.message); });
    return () => { active=false; };
  }, [area]);
  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accounts.some(a => a.id === id)) return;
    setBusy(true); setError('');
    try { await api('/session', {method:'POST',body:JSON.stringify({id})}); router.replace(space.start); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }
  return <main className={'login-shell login-' + area + (aside ? ' login-atelier' : '')}><Link className="portal-brand" href="/">Meridian Loop</Link>
    {aside}
    <section className="panel"><h1>{heading ?? space.title}</h1><p>{lead ?? 'Choose your account to continue.'}</p>
    <form onSubmit={enter}><label htmlFor="account">Account</label>
      <select id="account" value={id} onChange={e=>setId(e.target.value)} disabled={!accounts.length}>
        {!accounts.length && <option value="">Loading accounts…</option>}
        {accounts.map(a => <option key={a.id} value={a.id}>{a.name}{a.city ? ' · ' + a.city : ''}</option>)}
      </select><button disabled={busy || !accounts.length}>{busy?'Signing in…':'Sign in'}</button>
      {error && <p role="alert" className="notice">{error}</p>}
    </form></section>
  </main>;
}
