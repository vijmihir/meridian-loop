'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Rfq } from '../../shared/marketplace';
import { api } from '../../shared/http';
import { getMe, getPublishedProducts, getRequests, useLoad } from './data';
import styles from './dashboard.module.css';

type SourcingNotification = {
  id: string;
  kind: string;
  title: string;
  body: string;
  at: string;
  link?: string;
};

const briefPath = '/brand/find-factory';
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const getNotifications = () => api<SourcingNotification[]>('/me/notifications');
const iconPaths = {
  request: 'M8 3h6l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2Zm6 0v5h4m-8 4h4m-4 4h4',
  quote: 'M20 11.5a6.5 6.5 0 0 1-6.5 6.5H9l-4 3v-4a6.5 6.5 0 0 1 4.5-12H14a6 6 0 0 1 6 6.5ZM9 10h6m-6 4h4',
  product: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9m-4-15.75 8 4.5',
  activity: 'M3 12h4l3-7 4 14 3-7h4',
} as const;

function DashboardIcon({ name }: { name: keyof typeof iconPaths }) {
  return <span className={styles.icon} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>
  </span>;
}

function requestPath(id: string, area: 'requests' | 'quotes' = 'requests') {
  return `/brand/${area}/${encodeURIComponent(id)}`;
}

async function loadDashboard() {
  const [me, requests, products] = await Promise.all([getMe(), getRequests(), getPublishedProducts()]);
  const open = requests.filter(request => request.status === 'open');
  return {
    brand: me.company,
    metrics: [
      { label: 'Open sourcing requests', count: open.length, href: '/brand/requests', icon: 'request' },
      { label: 'Active quotations', count: open.reduce((sum, request) => sum + request.counts.quoted, 0), href: '/brand/quotes', icon: 'quote' },
      { label: 'Published products', count: products.filter(product => product.brandId === me.company.id).length, href: '/brand/products', icon: 'product' },
    ] as const,
    requests,
  };
}

function recentActivity(requests: Rfq[], notifications: SourcingNotification[]) {
  const requestIds = new Set(requests.map(request => request.id));
  const activity = requests.map(request => ({
    key: `request-${request.id}`, title: 'Sourcing request sent', detail: request.title,
    at: request.createdAt, href: requestPath(request.id),
  }));

  for (const entry of notifications) {
    if (entry.kind !== 'rfq' && entry.kind !== 'quote') continue;
    const id = entry.link?.match(/^#\/quotes\/([^/]+)$/)?.[1];
    if (!id || !requestIds.has(id)) continue;
    activity.push({
      key: `notification-${entry.id}`, title: entry.title, detail: entry.body,
      at: entry.at, href: requestPath(id, entry.kind === 'quote' ? 'quotes' : 'requests'),
    });
  }

  return activity.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
}

function DateLabel({ value }: { value: string }) {
  return <time dateTime={value}>{date.format(new Date(value))}</time>;
}

function RequestRow({ request }: { request: Rfq }) {
  const { quoted, invited } = request.counts;
  return <li>
    <Link className={styles.request} href={requestPath(request.id)}>
      <span className={styles.requestInfo}>
        <strong>{request.title}</strong>
        <small>{quoted} {quoted === 1 ? 'quotation' : 'quotations'} from {invited} {invited === 1 ? 'invitation' : 'invitations'}</small>
      </span>
      <span className={styles.requestMeta}>
        <span className={styles.status} data-state={request.status}>{request.status}</span>
        <DateLabel value={request.createdAt} />
      </span>
    </Link>
  </li>;
}

export function Dashboard() {
  const { value, error, refresh } = useLoad(loadDashboard);
  const notifications = useLoad(getNotifications);
  const activity = value ? recentActivity(value.requests, notifications.value ?? []) : [];

  return <div className={styles.page}>
    <header className={styles.heading}>
      <div>
        <h1>Sourcing desk</h1>
        <p>Find factories, manage requests and compare quotations.</p>
      </div>
      <div className={styles.actions}>
        <Link className={styles.secondary} href="/factories">Discover factories</Link>
        <Link className={`button ${styles.primary}`} href={briefPath}>
          <span aria-hidden="true" className={styles.plus}>+</span> Create sourcing request
        </Link>
      </div>
    </header>

    {!value && !error && <p className={styles.message} role="status">Loading your sourcing desk…</p>}
    {error && <div className={styles.message}>
      <p role="alert">{value ? 'Could not refresh your sourcing desk.' : 'Could not load your sourcing desk.'} {error}</p>
      <button type="button" onClick={refresh}>Try again</button>
    </div>}

    {value && <>
      <section className={styles.workspace} aria-label="Brand identity">
        <div className={styles.workspaceIdentity}>
          <span className={styles.monogram} aria-hidden="true">{value.brand.name.trim().charAt(0)}</span>
          <div className={styles.workspaceDetails}>
            <h2>{value.brand.name}</h2>
            <p>{[...new Set([value.brand.city, value.brand.country].filter(Boolean))].join(', ')}</p>
          </div>
        </div>
        <Link className={styles.textLink} href="/brand/profile">Brand profile <span aria-hidden="true">↗</span></Link>
        <figure className={styles.photo}>
          <Image src="/editorial/weaves.jpg" alt="Layers of striped and checked woven cloth"
            fill sizes="208px" unoptimized />
          <figcaption><a href="https://commons.wikimedia.org/wiki/File:Cloth-roll.jpg">Samanthafara</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></figcaption>
        </figure>
      </section>

      <ul className={styles.metrics} aria-label="Sourcing overview">
        {value.metrics.map(({ label, count, href, icon }) => <li key={href}>
          <Link href={href}>
            <DashboardIcon name={icon} />
            <span className={styles.metricValue}>
              <span>{label}</span>
              <strong>{count.toLocaleString('en-GB')}</strong>
            </span>
          </Link>
        </li>)}
      </ul>

      <div className={styles.records}>
        <section className={styles.panel} aria-labelledby="brand-recent-requests">
          <div className={styles.sectionHead}>
            <DashboardIcon name="request" />
            <h2 id="brand-recent-requests">Recent sourcing requests</h2>
            <Link className={styles.textLink} href="/brand/requests">View all <span aria-hidden="true">↗</span></Link>
          </div>
          {value.requests.length > 0
            ? <ul className={styles.list}>{value.requests.slice(0, 5).map(request => <RequestRow key={request.id} request={request} />)}</ul>
            : <div className={styles.empty}>
              <p>No sourcing requests yet.</p>
              <p>Start with a brief for the garment, quantity and delivery window.</p>
            </div>}
        </section>

        <section className={styles.panel} aria-labelledby="brand-recent-activity">
          <div className={styles.sectionHead}>
            <DashboardIcon name="activity" />
            <h2 id="brand-recent-activity">Recent sourcing activity</h2>
          </div>
          {notifications.error && <div className={styles.empty}>
            <p role="alert">Factory replies could not be loaded.</p>
            <button type="button" onClick={notifications.refresh}>Retry factory replies</button>
          </div>}
          {!notifications.value && !notifications.error && <p className={styles.empty} role="status">Loading factory replies…</p>}
          {activity.length > 0 && <ol className={styles.list}>{activity.map(entry => <li key={entry.key}>
              <Link className={styles.activity} href={entry.href}>
                <strong>{entry.title}</strong>
                <small>{entry.detail}</small>
                <DateLabel value={entry.at} />
              </Link>
            </li>)}</ol>}
          {activity.length === 0 && notifications.value && !notifications.error && <div className={styles.empty}>
              <p>No sourcing activity yet.</p>
              <p>Sent requests and factory replies will appear here.</p>
          </div>}
        </section>
      </div>
    </>}
  </div>;
}
