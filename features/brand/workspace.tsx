'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback } from 'react';
import type { FormEvent } from 'react';
import { api, write } from '../../shared/http';
import type { Rfq, RfqDetail } from '../../shared/marketplace';
import { getMe, getPublishedProducts } from './data';
import type { Company, Item } from './data';
import { DeskFeedback, DeskHeading, DeskLoadState, DeskProfileCard, formatDate, getRequests, quoteRows, useAction, useLoad } from '../../components/desk';

async function getProducts() {
  const [me, items] = await Promise.all([getMe(), getPublishedProducts()]);
  return items.filter(item => item.brandId === me.company.id);
}

function RequestList({ items, quotes }: { items: Rfq[]; quotes: boolean }) {
  const base = quotes ? '/brand/quotes/' : '/brand/requests/';
  return <section className="desk-panel" aria-labelledby="brand-request-list">
    <header className="desk-panel-head"><h2 id="brand-request-list">{quotes ? 'Requests with quotations' : 'All sourcing requests'}</h2><span>{items.length}</span></header>
    {items.length > 0 ? <ul className="desk-list">
      {items.map(request => <li key={request.id}>
        <Link className="desk-record" href={base + encodeURIComponent(request.id)}>
          <span className="desk-record-title">
            <strong>{request.title}</strong>
            <small>{request.quantity.toLocaleString('en-GB')} units · {request.target}</small>
          </span>
          <span className="desk-record-replies">
            <strong>{request.counts.quoted} {request.counts.quoted === 1 ? 'quotation' : 'quotations'}</strong>
            <small>{request.counts.invited} {request.counts.invited === 1 ? 'invitation' : 'invitations'}</small>
          </span>
          <span className="desk-record-status">
            <span className="desk-status" data-state={request.status}>{request.status}</span>
            <time dateTime={request.createdAt}>{formatDate(request.createdAt)}</time>
          </span>
        </Link>
      </li>)}
    </ul> : <div className="desk-empty">
      <strong>{quotes ? 'No quotations yet' : 'No sourcing requests yet'}</strong>
      <p>{quotes ? 'Factory quotations will appear here when a factory replies.' : 'Start a brief and send it to eligible factories to see your requests here.'}</p>
    </div>}
  </section>;
}

export function Profile() {
  const { value, error, refresh } = useLoad(getMe);
  return <section className="desk-work">
    <DeskHeading title="Brand profile" description="Manage your brand story, product range and main contact." />
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading your brand profile…" />}
    {value && <div className="desk-profile-grid">
      <DeskProfileCard company={value.company} label="Brand identity" />
      <ProfileForm key={value.company.id} company={value.company} />
    </div>}
  </section>;
}

function ProfileForm({ company }: { company: Company }) {
  const { busy, notice, error, run } = useAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    void run(() => write('/me/profile', data, 'PATCH'), 'Profile saved.');
  }

  return <form onSubmit={submit} className="desk-panel">
    <header className="desk-panel-head"><h2>Profile details</h2></header>
    <div className="desk-panel-body desk-form">
      <label>Brand story<textarea name="about" required defaultValue={company.about} maxLength={800} /></label>
      <label>Product range<input name="sells" defaultValue={company.sells} required maxLength={200} /></label>
      <label>Contact person<input name="contact" required defaultValue={company.contact} maxLength={80} /></label>
    </div>
    <div className="desk-panel-foot desk-actions">
      <button className="desk-primary" disabled={busy}>{busy ? 'Saving profile…' : 'Save profile'}</button>
      <DeskFeedback notice={notice} error={error} />
    </div>
  </form>;
}

export function Products() {
  const { value, error, refresh } = useLoad(getProducts);
  return <section className="desk-work">
    <DeskHeading title="My products" description="Update the retail price and stock shown in the shop." />
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading your products…" />}
    {value && (value.length > 0
      ? <div className="brand-product-grid">{value.map(item => <ProductForm key={item.slug} item={item} refresh={refresh} />)}</div>
      : <div className="desk-panel desk-empty"><strong>No published products</strong><p>Your published listings will appear here.</p></div>)}
  </section>;
}

function ProductForm({ item, refresh }: { item: Item; refresh: () => void }) {
  const { busy, notice, error, run } = useAction();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(async () => {
      await write('/products/' + encodeURIComponent(item.slug), { price: Number(data.get('price')), stock: Number(data.get('stock')) }, 'PATCH');
      refresh();
    }, 'Product updated.');
  }

  return <article className="desk-panel">
    <header className="desk-panel-body brand-product-head">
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
      <div className="desk-panel-body desk-form desk-form-pair">
        <label>Retail price (US$)<input name="price" type="number" min=".01" step=".01" required defaultValue={item.price} /></label>
        <label>Available stock<input type="number" name="stock" min="0" step="1" required defaultValue={item.stock} /></label>
      </div>
      <div className="desk-panel-foot desk-actions">
        <button className="desk-primary" disabled={busy}>{busy ? 'Saving product…' : 'Save product'}</button>
        <DeskFeedback notice={notice} error={error} />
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
  return <section className="desk-work">
    <DeskHeading title={title} description={quotes ? 'Review factory responses and compare commercial terms.' : 'Track invitations, supplier replies and request status.'}>
      <Link href="/brand/find-factory" className="desk-primary">Find a factory</Link>
    </DeskHeading>
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading={'Loading ' + title.toLowerCase() + '…'} />}
    {value && <RequestList quotes={quotes} items={quotes ? value.filter(request => request.counts.quoted) : value} />}
  </section>;
}

function Comparison({ id, quotes }: { id: string; quotes: boolean }) {
  const resource = '/rfqs/' + encodeURIComponent(id);
  const load = useCallback(() => api<RfqDetail>(resource), [resource]);
  const { value, error, refresh } = useLoad(load, 5000);
  const { busy, notice, error: actionError, run } = useAction();
  const back = quotes ? { href: '/brand/quotes', label: 'All quotations' } : { href: '/brand/requests', label: 'All requests' };
  const name = (makerId: string) => value?.makers.find(maker => maker.id === makerId)?.name || makerId;

  function action(path: 'sample' | 'close', body: unknown) {
    void run(async () => { await write(resource + '/' + path, body); refresh(); }, path === 'sample' ? 'Sample requested.' : 'Request closed.');
  }

  return <section className="desk-work">
    <DeskHeading title={value?.title ?? 'Request details'} description={value?.detail} back={back} />
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading request details…" />}
    {value && <>
      <dl className="desk-panel desk-summary">
        <div><dt>Status</dt><dd><span className="desk-status" data-state={value.status}>{value.status}</span></dd></div>
        <div><dt>Quantity</dt><dd>{value.quantity.toLocaleString('en-GB')} units</dd></div>
        <div><dt>Price target</dt><dd>{value.target}</dd></div>
        {value.deadline && <div><dt>Reply by</dt><dd><time dateTime={value.deadline}>{value.deadline}</time></dd></div>}
      </dl>
      <section className="desk-panel" aria-labelledby="brand-quote-comparison">
        <header className="desk-panel-head"><h2 id="brand-quote-comparison">Compare quotations</h2><span>{value.counts.quoted} received</span></header>
        {value.quotes.length > 0 ? <div className="desk-table" tabIndex={0} role="region" aria-label="Factory quotation terms">
          <table>
            <thead><tr><th scope="col">Terms</th>{value.quotes.map(quote => <th scope="col" key={quote.id}>{name(quote.makerId)}</th>)}</tr></thead>
            <tbody>
              {quoteRows.map(([label, render]) => <tr key={label}>
                <th scope="row">{label}</th>{value.quotes.map(quote => <td key={quote.id}>{render(quote)}</td>)}
              </tr>)}
              <tr><th scope="row">Sample</th>{value.quotes.map(quote => <td key={quote.id}>
                {quote.sampleRequestedAt ? 'Sample requested' : quote.status === 'quoted' && value.status === 'open'
                  ? <button className="desk-secondary" disabled={busy} aria-label={'Request sample from ' + name(quote.makerId)} onClick={() => action('sample', { makerId: quote.makerId })}>Request sample</button> : '—'}
              </td>)}</tr>
            </tbody>
          </table>
        </div> : <div className="desk-empty"><p>No supplier responses are available for this request yet.</p></div>}
        <div className="desk-panel-foot desk-actions">
          <button className="desk-secondary" onClick={refresh}>Refresh quotations</button>
          {value.status === 'open' && <button className="desk-secondary" disabled={busy} onClick={() => action('close', {})}>Close request</button>}
          <DeskFeedback notice={notice} error={actionError} />
        </div>
      </section>
    </>}
  </section>;
}
