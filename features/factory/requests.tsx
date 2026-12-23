'use client';

import Link from 'next/link';
import { useCallback } from 'react';
import type { FormEvent } from 'react';
import { api, write } from '../../shared/http';
import type { RfqDetail } from '../../shared/marketplace';
import { DeskFacts, DeskFeedback, DeskHeading, DeskLoadState, dollars, formatDate, getRequests, quoteRows, useAction, useLoad } from '../../components/desk';
import { byUrgency, getMe, requestPath, stage } from './data';
import type { FactoryRecord, Invitation } from './types';

export function Requests({ id, quotes }: { id?: string; quotes: boolean }) {
  return id ? <Request key={id} id={id} quotes={quotes} /> : <Inbox quotes={quotes} />;
}

function Inbox({ quotes }: { quotes: boolean }) {
  const { value, error, refresh } = useLoad(getRequests, 5000);
  const title = quotes ? 'Quotations' : 'Request inbox';
  const items = value && (quotes ? value.filter(r => r.myQuote?.status === 'quoted') : [...value].sort(byUrgency));
  return <section className="desk-work">
    <DeskHeading title={title} description={quotes ? 'Follow the quotations you have sent and the samples brands ask for.' : 'Invitations from brands, with the ones waiting on you first.'} />
    {(error || !items) && <DeskLoadState error={error} refresh={refresh} loading={'Loading ' + title.toLowerCase() + '…'} />}
    {items && <section className="desk-panel" aria-labelledby="factory-request-list">
      <header className="desk-panel-head"><h2 id="factory-request-list">{quotes ? 'Sent quotations' : 'All invitations'}</h2><span>{items.length}</span></header>
      {items.length > 0 ? <ul className="desk-list">
        {items.map(request => <li key={request.id}><InboxRow request={request} quotes={quotes} /></li>)}
      </ul> : <div className="desk-empty">
        <strong>{quotes ? 'No quotations yet' : 'No invitations yet'}</strong>
        <p>{quotes ? 'Quotations you send from the request inbox will appear here.' : 'When a brand invites your factory to quote, the request will appear here.'}</p>
        {quotes && <Link className="desk-secondary" href="/factory/requests">Open request inbox</Link>}
      </div>}
    </section>}
  </section>;
}

function InboxRow({ request, quotes }: { request: Invitation; quotes: boolean }) {
  const quote = request.myQuote;
  return <Link className="desk-record" href={requestPath(request.id, quotes ? 'quotes' : 'requests')}>
    <span className="desk-record-title">
      <strong>{request.title}</strong>
      <small>{request.brand.name} · {request.quantity.toLocaleString('en-GB')} units · {request.target}</small>
    </span>
    <span className="desk-record-replies">
      {quotes && quote
        ? <><strong>{dollars(quote.unitPrice)} a piece</strong><small>{quote.leadTimeDays} days{quote.sampleRequestedAt ? ' · Sample requested' : ''}</small></>
        : <><strong>{stage(request).label}</strong>{request.deadline && <small>Reply by {formatDate(request.deadline)}</small>}</>}
    </span>
    <span className="desk-record-status">
      <span className="desk-status" data-state={request.status}>{request.status}</span>
      <time dateTime={request.createdAt}>{formatDate(request.createdAt)}</time>
    </span>
  </Link>;
}

const facts = (r: RfqDetail) => [
  ['Material', r.requirements?.material || r.materials?.join(', ')],
  ['Certificates required', (r.requirements?.certifications ?? r.certifications)?.join(', ')],
  ['Delivery', r.requirements?.days ? `Within ${r.requirements.days} days` : ''],
  ['Destination', r.requirements?.destination],
].filter((fact): fact is [string, string] => !!fact[1]);

function Request({ id, quotes }: { id: string; quotes: boolean }) {
  const resource = '/rfqs/' + encodeURIComponent(id);
  const load = useCallback(() => Promise.all([api<RfqDetail>(resource), getMe()]).then(([request, me]) => ({ request, factory: me.company })), [resource]);
  const { value, error, refresh } = useLoad(load, 5000);
  const action = useAction();
  const send = (path: 'respond' | 'quote', fields: object, success: string) =>
    action.run(async () => { await write(resource + '/' + path, fields); refresh(); }, success);
  const request = value?.request;
  const back = quotes ? { href: '/factory/quotes', label: 'All quotations' } : { href: '/factory/requests', label: 'Request inbox' };

  return <section className="desk-work">
    <DeskHeading title={request?.title ?? 'Request details'} description={request && `${request.brand.name} invited your factory to quote.`} back={back} />
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading the request…" />}
    {value && request && <>
      <dl className="desk-panel desk-summary">
        <div><dt>Status</dt><dd><span className="desk-status" data-state={request.status}>{request.status}</span></dd></div>
        <div><dt>Brand</dt><dd>{request.brand.name}</dd></div>
        <div><dt>Quantity</dt><dd>{request.quantity.toLocaleString('en-GB')} units</dd></div>
        <div><dt>Price target</dt><dd>{request.target}</dd></div>
        {request.deadline && <div><dt>Reply by</dt><dd><time dateTime={request.deadline}>{formatDate(request.deadline)}</time></dd></div>}
      </dl>
      <div className="factory-request-grid">
        <section className="desk-panel" aria-labelledby="factory-brief">
          <header className="desk-panel-head"><h2 id="factory-brief">Brief</h2></header>
          <div className="desk-panel-body factory-brief">
            <p>{request.detail || 'The brand did not add more detail.'}</p>
            {facts(request).length > 0 && <DeskFacts rows={facts(request)} />}
          </div>
        </section>
        <section className="desk-panel" aria-labelledby="factory-response">
          <header className="desk-panel-head"><h2 id="factory-response">Your response</h2><span>{stage(request).label}</span></header>
          <fieldset className="factory-fieldset factory-response" disabled={action.busy}>
            <Response request={request} factory={value.factory} send={send} />
          </fieldset>
          <div className="desk-panel-foot factory-feedback"><DeskFeedback notice={action.notice} error={action.error} /></div>
        </section>
      </div>
    </>}
  </section>;
}

type Send = (path: 'respond' | 'quote', fields: object, success: string) => Promise<void>;
const fields = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); return Object.fromEntries(new FormData(event.currentTarget)); };

function Response({ request, factory, send }: { request: RfqDetail; factory: FactoryRecord; send: Send }) {
  const quote = request.myQuote, status = quote?.status;
  const open = request.status === 'open';
  if (quote?.status === 'quoted') return <>
    <DeskFacts className="desk-panel-body" rows={quoteRows.slice(1).map(([label, render]) => [label, render(quote)])} />
    {!!quote.revisions?.length && <details className="desk-panel-body"><summary>Earlier versions ({quote.revisions.length})</summary>
      <ol className="factory-versions">{quote.revisions.map((version, i) => <li key={version.at}>
        <strong>Version {i + 1}</strong> · {formatDate(version.at)} · {dollars(version.unitPrice)} a piece · {version.moq?.toLocaleString('en-GB')} minimum · {version.leadTimeDays} days · {version.incoterm}
      </li>)}</ol>
    </details>}
    {quote.sampleRequestedAt && <div className="desk-panel-body"><p className="factory-callout">{request.brand.name} asked for a sample on {formatDate(quote.sampleRequestedAt)}. These terms are now final.</p></div>}
    {open && !quote.sampleRequestedAt && <details className="desk-panel-body"><summary>Revise quotation</summary>
      <QuoteForm request={request} factory={factory} send={send} label="Send revised quotation" />
    </details>}
  </>;
  if (status === 'declined') return <p className="desk-panel-body desk-muted">You declined this invitation.{quote?.note && ` Your reason: “${quote.note}”`}</p>;
  if (!open) return <p className="desk-panel-body desk-muted">The brand {request.status === 'awarded' ? 'chose another factory' : 'closed this request'} before you sent a quotation.</p>;
  if (status === 'accepted') return <QuoteForm request={request} factory={factory} send={send} label="Send quotation" />;
  return <div className="desk-panel-body desk-form">
    {status === 'clarification' && <p className="desk-muted">You asked: “{quote?.note}” You can still accept or decline.</p>}
    <button type="button" className="desk-primary" onClick={() => send('respond', { status: 'accepted' }, 'Invitation accepted. Add your quotation below.')}>Accept invitation</button>
    <details><summary>Ask a question or decline</summary>
      <form className="desk-form" onSubmit={e => send('respond', fields(e), 'Response sent to ' + request.brand.name + '.')}>
        <label>Response<select name="status"><option value="clarification">Ask the brand a question</option><option value="declined">Decline the invitation</option></select></label>
        <label>Message<textarea required name="note" maxLength={300} /></label>
        <button type="submit" className="desk-secondary">Send response</button>
      </form>
    </details>
  </div>;
}

const today = () => new Date().toISOString().slice(0, 10);
const inDays = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

// Starts from the current quotation, or from the factory profile's terms for a first quotation.
function QuoteForm({ request, factory, send, label }: { request: RfqDetail; factory: FactoryRecord; send: Send; label: string }) {
  const quote = request.myQuote?.status === 'quoted' ? request.myQuote : undefined;
  return <form key={quote?.at} className="desk-panel-body desk-form" onSubmit={e => send('quote', fields(e), 'Quotation sent to ' + request.brand.name + '.')}>
    <div className="desk-form desk-form-grid">
      <label>Unit price (US$)<input name="unitPrice" type="number" inputMode="decimal" min=".01" max="100000" step=".01" required defaultValue={quote?.unitPrice ?? factory.priceRange.to} /></label>
      <label>Minimum order (pieces)<input name="moq" type="number" inputMode="numeric" min="1" required defaultValue={quote?.moq ?? factory.moq} /></label>
      <label>Production time (days)<input name="leadTimeDays" type="number" inputMode="numeric" min="1" max="365" required defaultValue={quote?.leadTimeDays ?? factory.leadTimeDays} /></label>
      <label>Sample cost (US$)<input name="sampleCost" type="number" inputMode="decimal" min="0" step=".01" defaultValue={quote?.sampleCost ?? factory.sampleCost} /></label>
      <label>Sample time (days)<input name="sampleDays" type="number" inputMode="numeric" min="1" max="120" defaultValue={quote?.sampleDays ?? factory.sampleDays} /></label>
      <label>Price valid until<input name="validUntil" type="date" min={today()} required defaultValue={quote?.validUntil ?? inDays(30)} /></label>
      <label>Trade terms<select name="incoterm" defaultValue={quote?.incoterm ?? factory.incoterms[0] ?? 'FOB'}>
        {['FOB', 'EXW', 'CIF', 'DAP', 'DDP'].map(term => <option key={term}>{term}</option>)}
      </select></label>
    </div>
    <label>Note to the brand<textarea name="note" maxLength={300} defaultValue={quote?.note} /></label>
    <button type="submit" className="desk-primary">{label}</button>
  </form>;
}
