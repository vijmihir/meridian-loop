import { createContext, useContext, useEffect, useState } from 'react';
import { Nav } from '../../features/home/nav';
import { Footer } from '../../features/site/footer';
import { api, track } from './api.js';
import { photoCredits } from './photos.js';
import Chat from './Chat.jsx';
import Profile from './Profile.jsx';
import Directory from './Directory.jsx';
import Join from './Join.jsx';
import SignIn from './SignIn.jsx';
import Account from './Account.jsx';
import Quotes from './Quotes.jsx';
import Inbox from './Inbox.jsx';
import Metrics from './Metrics.jsx';
import WhatsApp from './WhatsApp.jsx';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
export const toTop = () => window.scrollTo({ top: 0, behavior: 'instant' });
export const go = (to) => { window.location.hash = to; toTop(); };

// Hash routes: #/ (assistant), #/directory, #/m/:id, #/b/:id, #/join, #/signin, #/account, #/quotes[/new|/:id],
// #/inbox, #/metrics, #/whatsapp
function useRoute() {
  const read = () => {
    const [path, qs = ''] = (window.location.hash.slice(1) || '/').split('?');
    return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(qs) };
  };
  const [route, setRoute] = useState(read);
  // A screen opens at its top, also from a link in the footer. Back and Forward leave your place to the browser.
  useEffect(() => {
    const nav = window.navigation;
    let back = false;
    // A link to the screen you are on changes no address, so it is caught here.
    const moving = (e) => { if (e.hashChange) back = e.navigationType === 'traverse'; if (e.navigationType === 'replace' && e.userInitiated && e.destination.url === window.location.href) toTop(); };
    const on = () => { if (!back) toTop(); back = false; setRoute(read()); };
    nav?.addEventListener('navigate', moving); window.addEventListener('hashchange', on);
    return () => { nav?.removeEventListener('navigate', moving); window.removeEventListener('hashchange', on); };
  }, []);
  return route;
}

export default function App() {
  const { parts, params } = useRoute();
  // Links from the landing page arrive as app.html?q=... or ?role=maker.
  const search = new URLSearchParams(window.location.search);
  const [meta, setMeta] = useState(null);
  const [user, setUser] = useState(undefined);
  const [unread, setUnread] = useState(0);
  const [toast, setToast] = useState('');
  const notify = (t) => { setToast(t); setTimeout(() => setToast(''), 3500); };
  const refreshSession = () => api.get('/session').then((r) => setUser(r.user)).catch(() => setUser(null));
  const refreshUnread = () => (user ? api.get('/me').then((r) => setUnread(r.unread)).catch(() => {}) : setUnread(0));
  useEffect(() => { api.get('/meta').then(setMeta).catch(() => {}); refreshSession(); }, []);
  useEffect(() => { refreshUnread(); if (!user) return undefined; const t = setInterval(refreshUnread, 30_000); return () => clearInterval(t); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const [online, setOnline] = useState(typeof navigator === 'undefined' || navigator.onLine !== false);
  useEffect(() => {
    const up = () => setOnline(true), down = () => setOnline(false);
    window.addEventListener('online', up); window.addEventListener('offline', down);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); };
  }, []);
  const [page, id] = parts;
  const onChat = !page || page === 'search';
  const here = (p) => ((p === 'chat' ? onChat : page === p) ? 'page' : undefined);

  async function reset() {
    if (!confirm('Remove every company, quote and message added during the demo?')) return;
    try { await api.post('/reset'); notify('Demo reset.'); go('/'); refreshUnread(); } catch (e) { notify(e.message); }
  }

  // The header's skip link points at #main, which would read as the name of a screen here, so it only moves the focus.
  const skip = (e) => { if (e.target.closest('.skip')) { e.preventDefault(); document.getElementById('main').focus(); } };

  const ctx = { meta, notify, user, setUser, refreshSession, unread, refreshUnread, track, refreshMeta: () => api.get('/meta').then(setMeta) };
  return (
    <Ctx.Provider value={ctx}>
      <div onClick={skip}><Nav at={onChat ? 'assistant' : 'site'} /></div>
      <main id="main" tabIndex={-1} data-tone="light"><div className="shop market">
        <div className="shop-bar"><div className="wrap">
          <nav aria-label="Marketplace">
            <a href="#/" aria-current={here('chat')}>Assistant</a>
            <a href="#/directory" aria-current={here('directory')}>Directory</a>
            {user && user.role !== 'team' && <a href="#/quotes" aria-current={here('quotes')}>Quotes</a>}
            {user && <a href="#/inbox" aria-current={here('inbox')}>Inbox{unread > 0 && <span className="count" aria-label={`${unread} unread`}>{unread}</span>}</a>}
            {user === null && <a href="#/join" aria-current={here('join')} className="wide-only">List your company</a>}
            {user ? <a href="#/account" aria-current={here('account')} className="is-me">{user.role === 'team' ? 'Team' : user.name.split(' ')[0]}</a>
              : <a href="#/signin" aria-current={here('signin')} className="is-me">Sign in</a>}
          </nav>
        </div></div>
        {onChat && <Chat initial={params.get('q') || search.get('q') || ''} role={search.get('role') === 'maker' ? 'maker' : 'brand'} />}
        {page === 'm' && <Profile kind="maker" id={id} />}
        {page === 'b' && <Profile kind="brand" id={id} />}
        {page === 'directory' && <Directory tab={params.get('tab') === 'brands' ? 'brands' : 'makers'} />}
        {page === 'join' && <Join side={params.get('side') === 'brand' ? 'brand' : 'maker'} />}
        {page === 'signin' && <SignIn next={params.get('next')} />}
        {page === 'account' && <Account />}
        {page === 'quotes' && <Quotes id={id} params={params} />}
        {page === 'inbox' && <Inbox />}
        {page === 'metrics' && <Metrics />}
        {page === 'whatsapp' && <WhatsApp params={params} />}
      </div></main>
      <Footer credits={<>
        <nav className="market-foot" aria-label="Demo tools">
          <a href="#/metrics">Pilot metrics</a><a href="#/whatsapp">WhatsApp channel</a>
          {meta?.demo && <button type="button" onClick={reset}>Reset demo</button>}
        </nav>
        <details className="credits"><summary>Stand-in photographs via Wikimedia Commons</summary>
          <p>Photographs by {photoCredits.map((p, i) => <span key={p.page}>{i > 0 && ', '}<a href={p.page} rel="noreferrer" target="_blank">{p.credit}</a> ({p.license})</span>)}.</p></details>
      </>} />
      {!online && <div className="offline" role="status">You’re offline. Answers will come back when your connection does.</div>}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Ctx.Provider>
  );
}
