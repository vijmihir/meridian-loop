'use client';

import Link from 'next/link';
import type { Rfq } from '../../shared/marketplace';
import { DateLabel, DeskActivity, DeskDashboard, DeskEmpty, DeskIdentity, DeskMetrics, DeskSection, deskStyles as styles, getNotifications, getRequests, rfqIdFromLink, useLoad } from '../../components/desk';
import type { DeskActivityEntry, DeskMetric, DeskNotification } from '../../components/desk';
import { getMe, getPublishedProducts } from './data';

const briefPath = '/brand/find-factory';

function requestPath(id: string, area: 'requests' | 'quotes' = 'requests') {
  return `/brand/${area}/${encodeURIComponent(id)}`;
}

async function loadDashboard() {
  const [me, requests, products] = await Promise.all([getMe(), getRequests(), getPublishedProducts()]);
  const open = requests.filter(request => request.status === 'open');
  const metrics: DeskMetric[] = [
    { label: 'Open sourcing requests', count: open.length, href: '/brand/requests', icon: 'request' },
    { label: 'Active quotations', count: open.reduce((sum, request) => sum + request.counts.quoted, 0), href: '/brand/quotes', icon: 'quote' },
    { label: 'Published products', count: products.filter(product => product.brandId === me.company.id).length, href: '/brand/products', icon: 'product' },
  ];
  return { brand: me.company, metrics, requests };
}

function recentActivity(requests: Rfq[], notifications: DeskNotification[]) {
  const requestIds = new Set(requests.map(request => request.id));
  const activity: DeskActivityEntry[] = requests.map(request => ({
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
  const dashboard = useLoad(loadDashboard);
  const notifications = useLoad(getNotifications);

  return <DeskDashboard title="Sourcing desk" description="Find factories, manage requests and compare quotations." name="sourcing desk" state={dashboard}
    actions={<>
      <Link className={styles.secondary} href="/factories">Discover factories</Link>
      <Link className={`button ${styles.primary}`} href={briefPath}>
        <span aria-hidden="true" className={styles.plus}>+</span> Create sourcing request
      </Link>
    </>}>
    {value => <>
      <DeskIdentity company={value.brand} label="Brand identity" profile={{ href: '/brand/profile', label: 'Brand profile' }}
        photo={{ src: '/editorial/weaves.jpg', alt: 'Layers of striped and checked woven cloth', position: '51% 56%',
          credit: <><a href="https://commons.wikimedia.org/wiki/File:Cloth-roll.jpg">Samanthafara</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></> }} />

      <DeskMetrics label="Sourcing overview" metrics={value.metrics} />

      <div className={styles.records}>
        <DeskSection id="brand-recent-requests" icon="request" title="Recent sourcing requests" more="/brand/requests">
          {value.requests.length > 0
            ? <ul className={styles.list}>{value.requests.slice(0, 5).map(request => <RequestRow key={request.id} request={request} />)}</ul>
            : <DeskEmpty title="No sourcing requests yet." hint="Start with a brief for the garment, quantity and delivery window." />}
        </DeskSection>

        <DeskActivity id="brand-recent-activity" title="Recent sourcing activity" source="factory replies" notifications={notifications}
          entries={recentActivity(value.requests, notifications.value ?? [])}
          empty={{ title: 'No sourcing activity yet.', hint: 'Sent requests and factory replies will appear here.' }} />
      </div>
    </>}
  </DeskDashboard>;
}
