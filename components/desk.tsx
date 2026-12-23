'use client';

// Building blocks shared by the Brand and Factory workspaces. Styles: components/desk.css and desk-dashboard.module.css.
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api, message } from '../shared/http';
import type { Quote, Rfq } from '../shared/marketplace';
import styles from './desk-dashboard.module.css';

export { styles as deskStyles };

// Loads on mount, on window focus and, with an interval, while the tab is visible. refresh() loads again.
export function useLoad<T>(load: () => Promise<T>, interval?: number) {
  const [value, setValue] = useState<T>();
  const [error, setError] = useState('');
  const [revision, bump] = useState(0);
  useEffect(() => {
    let live = true;
    const refresh = () => load().then(v => { if (live) { setValue(v); setError(''); } }).catch(e => { if (live) setError(message(e)); });
    void refresh();
    window.addEventListener('focus', refresh);
    const timer = interval ? setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, interval) : undefined;
    return () => { live = false; clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [load, revision, interval]);
  return { value, error, setValue, refresh: () => bump(n => n + 1) };
}

// One form action at a time: busy while it runs, then a notice or an error for DeskFeedback.
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  async function run(task: () => Promise<unknown>, success: string) {
    setBusy(true); setNotice(''); setError('');
    try { await task(); setNotice(success); }
    catch (err) { setError(message(err)); }
    finally { setBusy(false); }
  }
  return { busy, notice, error, run };
}

export function DeskFeedback({ notice, error }: { notice: string; error: string }) {
  return error ? <p className="desk-error" role="alert">{error}</p> : <p className="desk-feedback" role="status">{notice}</p>;
}

export const getRequests = () => api<Rfq[]>('/rfqs');

// The terms of a quotation, in reading order: the brand's comparison table and the factory's own quotation.
export const dollars = (value?: number) => typeof value === 'number' ? 'US$' + value.toFixed(2) : '—';
export const quoteRows: [string, (quote: Quote) => string][] = [
  ['Response', quote => quote.status],
  ['Unit price', quote => dollars(quote.unitPrice)],
  ['Minimum order', quote => quote.moq ? quote.moq + ' pieces' : '—'],
  ['Production time', quote => quote.leadTimeDays ? quote.leadTimeDays + ' days' : '—'],
  ['Sample cost', quote => dollars(quote.sampleCost)],
  ['Sample time', quote => quote.sampleDays ? quote.sampleDays + ' days' : '—'],
  ['Trade terms', quote => quote.incoterm || '—'],
  ['Valid until', quote => quote.validUntil || '—'],
  ['Factory note', quote => quote.note || '—'],
  ['Quotation version', quote => quote.status === 'quoted' ? String(1 + (quote.revisions?.length || 0)) : '—'],
];

export const place = (company: { city?: string; country?: string }) =>
  [...new Set([company.city, company.country].filter(Boolean))].join(', ');

const dates = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (value: string) => dates.format(new Date(value));
export function DateLabel({ value }: { value: string }) {
  return <time dateTime={value}>{formatDate(value)}</time>;
}

export type DeskNotification = { id: string; kind: string; title: string; body: string; at: string; link?: string; read?: boolean };
export const getNotifications = () => api<DeskNotification[]>('/me/notifications');

// Notifications still carry the legacy app's hash links, such as #/quotes/rfq-1004.
export const rfqIdFromLink = (link?: string) => link?.match(/^#\/quotes\/([^/]+)$/)?.[1];

const iconPaths = {
  request: 'M8 3h6l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2Zm6 0v5h4m-8 4h4m-4 4h4',
  quote: 'M20 11.5a6.5 6.5 0 0 1-6.5 6.5H9l-4 3v-4a6.5 6.5 0 0 1 4.5-12H14a6 6 0 0 1 6 6.5ZM9 10h6m-6 4h4',
  product: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9m-4-15.75 8 4.5',
  activity: 'M3 12h4l3-7 4 14 3-7h4',
  sample: 'M9 3h6m-5 0v5.5L5 18a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3L14 8.5V3M7.5 14h9',
  certificate: 'M12 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm-2.5 5.5 1.8 1.8 3.5-3.5M8.5 13.5 7 21l5-2.5 5 2.5-1.5-7.5',
  checklist: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
} as const;
export type DeskIconName = keyof typeof iconPaths;

export function DeskIcon({ name }: { name: DeskIconName }) {
  return <span className={styles.icon} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>
  </span>;
}

export function DeskHeading({ title, description, back, children }: {
  title: string;
  description?: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return <header className="desk-heading">
    <div>
      {back && <Link className="desk-back" href={back.href}><span aria-hidden="true">←</span> {back.label}</Link>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
    {children && <div className="desk-actions">{children}</div>}
  </header>;
}

export function DeskLoadState({ error, refresh, loading }: {
  error: string;
  refresh: () => void;
  loading?: string;
}) {
  if (error) return <div className="desk-load">
    <p role="alert">{error}</p>
    <button type="button" className="desk-secondary" onClick={refresh}>Try again</button>
  </div>;
  return <p className="desk-load" role="status">{loading}</p>;
}

// The identity card beside a profile form.
export function DeskProfileCard({ company, label }: { company: { name: string; city?: string; country?: string }; label: string }) {
  return <aside className="desk-panel desk-identity" aria-label={label}>
    <span className="desk-monogram" aria-hidden="true">{Array.from(company.name.trim())[0]}</span>
    <h2>{company.name}</h2>
    <p>{place(company)}</p>
  </aside>;
}

export type DeskMetric = { label: string; count: number; href: string; icon: DeskIconName };
export function DeskMetrics({ label, metrics }: { label: string; metrics: readonly DeskMetric[] }) {
  return <ul className={styles.metrics} aria-label={label}>
    {metrics.map(({ label, count, href, icon }) => <li key={label}>
      <Link href={href}>
        <DeskIcon name={icon} />
        <span className={styles.metricValue}>
          <span>{label}</span>
          <strong>{count.toLocaleString('en-GB')}</strong>
        </span>
      </Link>
    </li>)}
  </ul>;
}

export function DeskSection({ id, icon, title, more, children }: { id: string; icon: DeskIconName; title: string; more?: string; children: ReactNode }) {
  return <section className={styles.panel} aria-labelledby={id}>
    <div className={styles.sectionHead}>
      <DeskIcon name={icon} />
      <h2 id={id}>{title}</h2>
      {more && <Link className={styles.textLink} href={more}>View all <span aria-hidden="true">↗</span></Link>}
    </div>
    {children}
  </section>;
}

export function DeskFacts({ rows, className }: { rows: [string, ReactNode][]; className?: string }) {
  return <dl className={className ? 'desk-facts ' + className : 'desk-facts'}>
    {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>;
}

export function DeskEmpty({ title, hint }: { title: string; hint: string }) {
  return <div className={styles.empty}><p>{title}</p><p>{hint}</p></div>;
}

export type DeskActivityEntry = { key: string; title: string; detail: string; at: string; href: string };
// Recent activity from notifications. `source` names them in the loading and error text, such as 'factory replies'.
export function DeskActivity({ id, title, entries, notifications, source, empty }: {
  id: string;
  title: string;
  entries: DeskActivityEntry[];
  notifications: { value?: unknown; error: string; refresh: () => void };
  source: string;
  empty: { title: string; hint: string };
}) {
  return <DeskSection id={id} icon="activity" title={title}>
    {notifications.error && <div className={styles.empty}>
      <p role="alert">{source.charAt(0).toUpperCase() + source.slice(1)} could not be loaded.</p>
      <button type="button" onClick={notifications.refresh}>Retry {source}</button>
    </div>}
    {notifications.value === undefined && !notifications.error && <p className={styles.empty} role="status">Loading {source}…</p>}
    {entries.length > 0 && <ol className={styles.list}>{entries.map(entry => <li key={entry.key}>
      <Link className={styles.activity} href={entry.href}>
        <strong>{entry.title}</strong>
        <small>{entry.detail}</small>
        <DateLabel value={entry.at} />
      </Link>
    </li>)}</ol>}
    {entries.length === 0 && notifications.value !== undefined && !notifications.error && <DeskEmpty {...empty} />}
  </DeskSection>;
}

// A dashboard page: serif heading with actions, then the loading or error message, then the content once loaded.
export function DeskDashboard<T>({ title, description, actions, name, state, children }: {
  title: string;
  description: string;
  actions: ReactNode;
  name: string;
  state: { value?: T; error: string; refresh: () => void };
  children: (value: T) => ReactNode;
}) {
  return <div className={styles.page}>
    <header className={styles.heading}>
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className={styles.actions}>{actions}</div>
    </header>
    {!state.value && !state.error && <p className={styles.message} role="status">Loading your {name}…</p>}
    {state.error && <div className={styles.message}>
      <p role="alert">{(state.value ? 'Could not refresh your ' : 'Could not load your ') + name + '.'} {state.error}</p>
      <button type="button" onClick={state.refresh}>Try again</button>
    </div>}
    {state.value && children(state.value)}
  </div>;
}

// The company card that opens each dashboard: monogram, name, place, a profile link and a credited photograph.
export function DeskIdentity({ company, label, profile, photo }: {
  company: { name: string; city?: string; country?: string };
  label: string;
  profile: { href: string; label: string };
  photo: { src: string; alt: string; position?: string; credit: ReactNode };
}) {
  return <section className={styles.workspace} aria-label={label}>
    <div className={styles.workspaceIdentity}>
      <span className={styles.monogram} aria-hidden="true">{company.name.trim().charAt(0)}</span>
      <div className={styles.workspaceDetails}>
        <h2>{company.name}</h2>
        <p>{place(company)}</p>
      </div>
    </div>
    <Link className={styles.textLink} href={profile.href}>{profile.label} <span aria-hidden="true">↗</span></Link>
    <figure className={styles.photo}>
      <Image src={photo.src} alt={photo.alt} fill sizes="208px" unoptimized style={photo.position ? { objectPosition: photo.position } : undefined} />
      <figcaption>{photo.credit}</figcaption>
    </figure>
  </section>;
}
