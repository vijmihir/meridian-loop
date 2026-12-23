'use client';

import Link from 'next/link';
import { DateLabel, DeskActivity, DeskDashboard, DeskEmpty, DeskIdentity, DeskMetrics, DeskSection, deskStyles as styles, getNotifications, getRequests, rfqIdFromLink, useLoad } from '../../components/desk';
import type { DeskActivityEntry, DeskMetric, DeskNotification } from '../../components/desk';
import { byUrgency, certificatesToRenew, getMe, profileChecklist, requestPath, stage } from './data';
import type { Invitation } from './types';

async function loadDashboard() {
  const [me, requests] = await Promise.all([getMe(), getRequests()]);
  const open = requests.filter(r => r.status === 'open');
  const metrics: DeskMetric[] = [
    { label: 'Invitations to answer', count: requests.filter(r => stage(r).todo && !r.myQuote?.sampleRequestedAt).length, href: '/factory/requests', icon: 'request' },
    { label: 'Quotations with brands', count: open.filter(r => r.myQuote?.status === 'quoted').length, href: '/factory/quotes', icon: 'quote' },
    { label: 'Samples requested', count: open.filter(r => r.myQuote?.sampleRequestedAt).length, href: '/factory/quotes', icon: 'sample' },
  ];
  return { factory: me.company, metrics, todo: requests.filter(r => stage(r).todo).sort(byUrgency), renew: certificatesToRenew(me.company), checklist: profileChecklist(me.company) };
}

// Brand messages about requests open the request; certificate decisions open the certificates.
function recentActivity(notifications: DeskNotification[]): DeskActivityEntry[] {
  return notifications.flatMap(entry => {
    const id = rfqIdFromLink(entry.link);
    const href = entry.kind === 'certificate' ? '/factory/certificates' : id ? requestPath(id) : null;
    return href ? [{ key: entry.id, title: entry.title, detail: entry.body, at: entry.at, href }] : [];
  }).slice(0, 5);
}

function InvitationRow({ request }: { request: Invitation }) {
  return <li>
    <Link className={styles.request} href={requestPath(request.id)}>
      <span className={styles.requestInfo}>
        <strong>{request.title}</strong>
        <small>{request.brand.name} · {request.quantity.toLocaleString('en-GB')} units · {request.target}</small>
      </span>
      <span className={styles.requestMeta}>
        <small>{stage(request).label}</small>
        {request.deadline ? <small>Reply by <DateLabel value={request.deadline} /></small> : <DateLabel value={request.createdAt} />}
      </span>
    </Link>
  </li>;
}

export function Dashboard() {
  const dashboard = useLoad(loadDashboard, 5000);
  const notifications = useLoad(getNotifications, 5000);

  return <DeskDashboard title="Production desk" description="Answer brand invitations, send quotations and keep your site evidence current." name="production desk" state={dashboard}
    actions={<>
      <Link className={styles.secondary} href="/factory/certificates">Site certificates</Link>
      <Link className={`button ${styles.primary}`} href="/factory/requests">Open request inbox</Link>
    </>}>
    {value => <>
      <DeskIdentity company={value.factory} label="Factory identity" profile={{ href: '/factory/profile', label: 'Factory profile' }}
        photo={{ src: '/editorial/yarn.jpg', alt: 'Cones of yarn in soft colours',
          credit: <>Emilymaayy · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></> }} />

      <DeskMetrics label="Production overview" metrics={value.metrics} />

      <div className={styles.records}>
        <DeskSection id="factory-needs-response" icon="request" title="Needs your response" more="/factory/requests">
          {value.todo.length > 0
            ? <ul className={styles.list}>{value.todo.slice(0, 5).map(request => <InvitationRow key={request.id} request={request} />)}</ul>
            : <DeskEmpty title="Nothing needs a response." hint="New invitations from brands will appear here first." />}
        </DeskSection>

        <DeskActivity id="factory-recent-activity" title="Recent brand activity" source="brand messages" notifications={notifications}
          entries={recentActivity(notifications.value ?? [])}
          empty={{ title: 'No brand activity yet.', hint: 'Invitations, sample requests and certificate decisions will appear here.' }} />
      </div>

      <div className={styles.records}>
        <DeskSection id="factory-renew" icon="certificate" title="Certificates to renew" more="/factory/certificates">
          {value.renew.length > 0
            ? <ul className={styles.list}>{value.renew.map(({ certificate, expires, days, site }) => <li key={site + certificate.name}>
              <Link className={styles.request} href="/factory/certificates">
                <span className={styles.requestInfo}>
                  <strong>{certificate.name}</strong>
                  <small>{site} · {certificate.issuer}</small>
                </span>
                <span className={styles.requestMeta}>
                  <small>{days < 0 ? 'Expired' : days === 0 ? 'Expires today' : `Expires in ${days} ${days === 1 ? 'day' : 'days'}`}</small>
                  <DateLabel value={expires} />
                </span>
              </Link>
            </li>)}</ul>
            : <DeskEmpty title="No certificate expires in the next 90 days." hint="Certificates appear here 90 days before they expire." />}
        </DeskSection>

        <DeskSection id="factory-completeness" icon="checklist" title="Profile completeness">
          <div className={styles.empty}><p>{value.checklist.filter(item => item.done).length} of {value.checklist.length} complete. Brands read a complete page before they invite a factory.</p></div>
          <ul className={styles.list}>{value.checklist.filter(item => !item.done).map(item => <li key={item.label}>
            <Link className={styles.activity} href={item.href}><strong>{item.label}</strong></Link>
          </li>)}</ul>
        </DeskSection>
      </div>
    </>}
  </DeskDashboard>;
}
