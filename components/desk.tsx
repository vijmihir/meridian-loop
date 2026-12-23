'use client';

// Building blocks shared by the Brand and Factory workspaces. Styles: components/desk.css and desk-dashboard.module.css.
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api, message } from '../shared/http';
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
