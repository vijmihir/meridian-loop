'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../../shared/http';
import type { Quote, Rfq, RfqDetail } from '../../shared/marketplace';
import { getMe, getPublishedProducts, getRequests, message, useLoad, write } from './data';
import type { Company, Item } from './data';
import { BrandHeading, BrandLoadState } from './workspace-ui';

const dates = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

async function getProducts() {
  const [me, items] = await Promise.all([getMe(), getPublishedProducts()]);
  return items.filter(item => item.brandId === me.company.id);
}

function RequestList({ items, quotes }: { items: Rfq[]; quotes: boolean }) {
  const base = quotes ? '/brand/quotes/' : '/brand/requests/';
  return <section className="brand-panel" aria-labelledby="brand-request-list">
    <header className="brand-panel-head"><h2 id="brand-request-list">{quotes ? 'Requests with quotations' : 'All sourcing requests'}</h2><span>{items.length}</span></header>
    {items.length > 0 ? <ul className="brand-list">
      {items.map(request => <li key={request.id}>
        <Link className="brand-record" href={base + encodeURIComponent(request.id)}>
          <span className="brand-record-title">
            <strong>{request.title}</strong>
            <small>{request.quantity.toLocaleString('en-GB')} units · {request.target}</small>
          </span>
          <span className="brand-record-replies">
            <strong>{request.counts.quoted} {request.counts.quoted === 1 ? 'quotation' : 'quotations'}</strong>
            <small>{request.counts.invited} {request.counts.invited === 1 ? 'invitation' : 'invitations'}</small>
          </span>
          <span className="brand-record-status">
            <span className="brand-status" data-state={request.status}>{request.status}</span>
            <time dateTime={request.createdAt}>{dates.format(new Date(request.createdAt))}</time>
          </span>
        </Link>
      </li>)}
    </ul> : <div className="brand-empty">
      <strong>{quotes ? 'No quotations yet' : 'No sourcing requests yet'}</strong>
      <p>{quotes ? 'Factory quotations will appear here when a factory replies.' : 'Start a brief and send it to eligible factories to see your requests here.'}</p>
    </div>}
  </section>;
}

export function Profile() {
  const { value, error, refresh } = useLoad(getMe);
  return <section className="brand-work">
    <BrandHeading title="Brand profile" description="Manage your brand story, product range and main contact." />
    {(error || !value) && <BrandLoadState error={error} refresh={refresh} loading="Loading your brand profile…" />}
    {value && <div className="brand-profile-grid">
      <aside className="brand-panel brand-identity" aria-label="Brand identity">
        <span className="brand-monogram" aria-hidden="true">{Array.from(value.company.name.trim())[0]}</span>
        <h2>{value.company.name}</h2>
        <p>{[...new Set([value.company.city, value.company.country].filter(Boolean))].join(', ')}</p>
      </aside>
      <ProfileForm key={value.company.id} company={value.company} />
    </div>}
  </section>;
}

function ProfileForm({ company }: { company: Company }) {
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setNotice('');
    setError('');
    try {
      await write('/me/profile', data, 'PATCH');
      setNotice('Profile saved.');
    } catch (err) { setError(message(err)); }
    finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="brand-panel">
    <header className="brand-panel-head"><h2>Profile details</h2></header>
    <div className="brand-panel-body brand-form">
      <label>Brand story<textarea name="about" required defaultValue={company.about} maxLength={800} /></label>
      <label>Product range<input name="sells" defaultValue={company.sells} required maxLength={200} /></label>
      <label>Contact person<input name="contact" required defaultValue={company.contact} maxLength={80} /></label>
    </div>
    <div className="brand-panel-foot brand-actions">
      <button className="brand-primary" disabled={busy}>{busy ? 'Saving profile…' : 'Save profile'}</button>
      {error ? <p className="brand-error" role="alert">{error}</p> : <p className="brand-feedback" role="status">{notice}</p>}
    </div>
  </form>;
}

export function Products() {
  const { value, error, refresh } = useLoad(getProducts);
  return <section className="brand-work">
    <BrandHeading title="My products" description="Update the retail price and stock shown in the shop." />
    {(error || !value) && <BrandLoadState error={error} refresh={refresh} loading="Loading your products…" />}
    {value && (value.length > 0
      ? <div className="brand-product-grid">{value.map(item => <ProductForm key={item.slug} item={item} refresh={refresh} />)}</div>
      : <div className="brand-panel brand-empty"><strong>No published products</strong><p>Your published listings will appear here.</p></div>)}
  </section>;
}

function ProductForm({ item, refresh }: { item: Item; refresh: () => void }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setNotice('');
    setError('');
    try {
      await write('/products/' + encodeURIComponent(item.slug), { price: Number(data.get('price')), stock: Number(data.get('stock')) }, 'PATCH');
      setNotice('Product updated.');
      refresh();
    } catch (err) { setError(message(err)); }
    finally { setBusy(false); }
  }

  return <article className="brand-panel">
    <header className="brand-panel-body brand-product-head">
      {item.image && <div className="brand-product-image">
        <Image src={item.image} alt={item.imageAlt ?? ''} fill sizes="72px" unoptimized />
      </div>}
      <div>
        <h2>{item.name}</h2>
        <p>{item.material}</p>
        <Link href={'/shop/products/' + encodeURIComponent(item.slug)}>View in shop <span aria-hidden="true">↗</span></Link>
      </div>
    </header>
    <form onSubmit={save}>
      <div className="brand-panel-body brand-form brand-form-pair">
        <label>Retail price (US$)<input name="price" type="number" min=".01" step=".01" required defaultValue={item.price} /></label>
        <label>Available stock<input type="number" name="stock" min="0" step="1" required defaultValue={item.stock} /></label>
      </div>
      <div className="brand-panel-foot brand-actions">
        <button className="brand-primary" disabled={busy}>{busy ? 'Saving product…' : 'Save product'}</button>
        {error ? <p className="brand-error" role="alert">{error}</p> : <p className="brand-feedback" role="status">{notice}</p>}
      </div>
    </form>
  </article>;
}

export function Requests({ id, quotes }: { id?: string; quotes: boolean }) {
  return id ? <Comparison key={id} id={id} quotes={quotes} /> : <Collection quotes={quotes} />;
}

function Collection({ quotes }: { quotes: boolean }) {
  const { value, error, refresh } = useLoad(getRequests, 5000);
  const title = quotes ? 'Quotations' : 'Sourcing requests';
  return <section className="brand-work">
    <BrandHeading title={title} description={quotes ? 'Review factory responses and compare commercial terms.' : 'Track invitations, supplier replies and request status.'}>
      <Link href="/brand/find-factory" className="brand-primary">Find a factory</Link>
    </BrandHeading>
    {(error || !value) && <BrandLoadState error={error} refresh={refresh} loading={'Loading ' + title.toLowerCase() + '…'} />}
    {value && <RequestList quotes={quotes} items={quotes ? value.filter(request => request.counts.quoted) : value} />}
  </section>;
}

const dollars = (value?: number) => typeof value === 'number' ? 'US$' + value.toFixed(2) : '—';
const quoteRows: [string, (quote: Quote) => string][] = [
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

function Comparison({ id, quotes }: { id: string; quotes: boolean }) {
  const resource = '/rfqs/' + encodeURIComponent(id);
  const load = useCallback(() => api<RfqDetail>(resource), [resource]);
  const { value, error, refresh } = useLoad(load, 5000);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const back = quotes ? { href: '/brand/quotes', label: 'All quotations' } : { href: '/brand/requests', label: 'All requests' };
  const name = (makerId: string) => value?.makers.find(maker => maker.id === makerId)?.name || makerId;

  async function action(path: 'sample' | 'close', body: unknown) {
    setBusy(true);
    setNotice('');
    setActionError('');
    try {
      await write(resource + '/' + path, body);
      refresh();
      setNotice(path === 'sample' ? 'Sample requested.' : 'Request closed.');
    } catch (err) { setActionError(message(err)); }
    finally { setBusy(false); }
  }

  return <section className="brand-work">
    <BrandHeading title={value?.title ?? 'Request details'} description={value?.detail} back={back} />
    {(error || !value) && <BrandLoadState error={error} refresh={refresh} loading="Loading request details…" />}
    {value && <>
      <dl className="brand-panel brand-summary">
        <div><dt>Status</dt><dd><span className="brand-status" data-state={value.status}>{value.status}</span></dd></div>
        <div><dt>Quantity</dt><dd>{value.quantity.toLocaleString('en-GB')} units</dd></div>
        <div><dt>Price target</dt><dd>{value.target}</dd></div>
        {value.deadline && <div><dt>Reply by</dt><dd><time dateTime={value.deadline}>{value.deadline}</time></dd></div>}
      </dl>
      <section className="brand-panel" aria-labelledby="brand-quote-comparison">
        <header className="brand-panel-head"><h2 id="brand-quote-comparison">Compare quotations</h2><span>{value.counts.quoted} received</span></header>
        {value.quotes.length > 0 ? <div className="brand-table" tabIndex={0} role="region" aria-label="Factory quotation terms">
          <table>
            <thead><tr><th scope="col">Terms</th>{value.quotes.map(quote => <th scope="col" key={quote.id}>{name(quote.makerId)}</th>)}</tr></thead>
            <tbody>
              {quoteRows.map(([label, render]) => <tr key={label}>
                <th scope="row">{label}</th>{value.quotes.map(quote => <td key={quote.id}>{render(quote)}</td>)}
              </tr>)}
              <tr><th scope="row">Sample</th>{value.quotes.map(quote => <td key={quote.id}>
                {quote.sampleRequestedAt ? 'Sample requested' : quote.status === 'quoted' && value.status === 'open'
                  ? <button className="brand-secondary" disabled={busy} aria-label={'Request sample from ' + name(quote.makerId)} onClick={() => action('sample', { makerId: quote.makerId })}>Request sample</button> : '—'}
              </td>)}</tr>
            </tbody>
          </table>
        </div> : <div className="brand-empty"><p>No supplier responses are available for this request yet.</p></div>}
        <div className="brand-panel-foot brand-actions">
          <button className="brand-secondary" onClick={refresh}>Refresh quotations</button>
          {value.status === 'open' && <button className="brand-secondary" disabled={busy} onClick={() => action('close', {})}>Close request</button>}
          {actionError ? <p className="brand-error" role="alert">{actionError}</p> : <p className="brand-feedback" role="status">{notice}</p>}
        </div>
      </section>
    </>}
  </section>;
}
