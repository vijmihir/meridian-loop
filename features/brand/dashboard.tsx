'use client';

import Link from 'next/link';
import type { Rfq } from '../../shared/marketplace';
import { DateLabel, DeskIcon, DeskIdentity, deskStyles as styles, getNotifications, rfqIdFromLink, useLoad } from '../../components/desk';
import type { DeskNotification } from '../../components/desk';
import { getMe, getPublishedProducts, getRequests } from './data';

const briefPath = '/brand/find-factory';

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

function recentActivity(requests: Rfq[], notifications: DeskNotification[]) {
  const requestIds = new Set(requests.map(request => request.id));
  const activity = requests.map(request => ({
    key: `request-${request.id}`, title: 'Sourcing request sent', detail: request.title,
    at: request.createdAt, href: requestPath(request.id),
  }));

  for (const entry of notifications) {
    if (entry.kind !== 'rfq' && entry.kind !== 'quote') continue;
    const id = rfqIdFromLink(entry.link);
    if (!id || !requestIds.has(id)) continue;
    activity.push({
      key: `notification-${entry.id}`, title: entry.title, detail: entry.body,
      at: entry.at, href: requestPath(id, entry.kind === 'quote' ? 'quotes' : 'requests'),
    });
  }

  return activity.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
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
      <DeskIdentity company={value.brand} label="Brand identity" profile={{ href: '/brand/profile', label: 'Brand profile' }}
        photo={{ src: '/editorial/weaves.jpg', alt: 'Layers of striped and checked woven cloth', position: '51% 56%',
          credit: <><a href="https://commons.wikimedia.org/wiki/File:Cloth-roll.jpg">Samanthafara</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></> }} />

      <ul className={styles.metrics} aria-label="Sourcing overview">
        {value.metrics.map(({ label, count, href, icon }) => <li key={href}>
          <Link href={href}>
            <DeskIcon name={icon} />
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
            <DeskIcon name="request" />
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
            <DeskIcon name="activity" />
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
