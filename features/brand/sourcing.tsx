'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../../shared/http';
import type { Match, Requirements, Rfq } from '../../shared/marketplace';
import { message, readDraft, saveDraft, useLoad, write } from './data';
import type { Draft } from './data';
import { BrandHeading, BrandLoadState } from './workspace-ui';

const example = 'I need 500 organic cotton T-shirts, under US$8 per unit, within 10 weeks.';
const labels = {
  product: 'Product category', quantity: 'Quantity (pieces)', material: 'Material',
  price: 'Unit price below (US$)', days: 'Delivery within (days)', destination: 'Destination', certifications: 'Required certificates',
};
type Field = keyof typeof labels;
const numberFields: Field[] = ['quantity', 'price', 'days'];

export function Finder() {
  const router = useRouter();
  const [text, setText] = useState(example);
  const [requirements, setRequirements] = useState<Requirements | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState<string | null>(null);
  const requirementsHeading = useRef<HTMLHeadingElement>(null);
  const hasRequirements = requirements !== null;

  useEffect(() => {
    if (hasRequirements) requirementsHeading.current?.focus();
  }, [hasRequirements]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (!requirements) {
        const [draft, extracted] = await Promise.all([readDraft(), write<Requirements>('/matching/extract', { text })]);
        setRevision(draft?.revision ?? null);
        setRequirements(extracted);
        return;
      }
      await write('/matching/results', requirements);
      await saveDraft({ text, requirements, selected: [], submissionId: crypto.randomUUID(), revision });
      router.push('/brand/matches');
    } catch (err) { setError(message(err)); }
    finally { setBusy(false); }
  }

  function change(field: Field, value: string) {
    if (!requirements) return;
    let next: string | string[] | number | null = value;
    if (field === 'certifications') next = value.split(',').map(term => term.trim());
    if (numberFields.includes(field)) next = value === '' ? null : Number(value);
    setRequirements({ ...requirements, [field]: next });
  }

  return <section className="brand-work">
    <BrandHeading title="Find a factory" description="Describe the garment, order size and delivery window. Confirm the extracted details before matching." />
    <form onSubmit={submit} className="brand-flow">
      <section className="brand-panel" aria-labelledby="brand-sourcing-brief">
        <header className="brand-panel-head"><h2 id="brand-sourcing-brief"><label htmlFor="brief">Sourcing brief</label></h2></header>
        <div className="brand-panel-body brand-form">
          <textarea id="brief" required disabled={busy} maxLength={600} value={text} onChange={e => { setText(e.target.value); setRequirements(null); }} />
        </div>
      </section>
      {requirements && <section className="brand-panel" aria-labelledby="brand-requirements">
        <header className="brand-panel-head"><h2 id="brand-requirements" ref={requirementsHeading} tabIndex={-1}>Confirm requirements</h2></header>
        <div className="brand-panel-body brand-flow">
          <p className="brand-muted">Must-haves exclude factories that cannot meet them.</p>
          <div className="brand-form brand-form-grid">{(Object.keys(labels) as Field[]).map(field => <div className="brand-criteria-field" key={field}>
            <label htmlFor={'req-' + field}>{labels[field]}</label>
            <input id={'req-' + field} required={field === 'product' || field === 'quantity' || requirements.must.includes(field)}
              disabled={busy} type={numberFields.includes(field) ? 'number' : 'text'} step={field === 'price' ? '0.01' : undefined}
              min={field === 'price' ? '0.01' : '1'} value={field === 'certifications' ? requirements.certifications.join(', ') : requirements[field] ?? ''}
              onChange={e => change(field, e.target.value)} />
            <label className="brand-check"><input type="checkbox" aria-label={labels[field] + ' must-have'} disabled={busy || field === 'product'}
              checked={field === 'product' || requirements.must.includes(field)} onChange={e => setRequirements({
                ...requirements, must: e.target.checked ? [...requirements.must, field] : requirements.must.filter(item => item !== field),
              })} />Must-have</label>
          </div>)}</div>
        </div>
      </section>}
      <div className="brand-actions">
        <button className="brand-primary" disabled={busy}>{busy ? 'Working…' : requirements ? 'Find matching factories' : 'Extract requirements'}</button>
        {error && <p className="brand-error" role="alert">{error}</p>}
      </div>
    </form>
  </section>;
}

async function loadResults() {
  const draft = await readDraft();
  return { draft, matches: draft ? await write<Match[]>('/matching/results', draft.requirements) : [] };
}

function Breakdown({ match }: { match: Match }) {
  return <details className="brand-breakdown"><summary>Score breakdown</summary>
    <ul className="brand-facts">{match.parts.map((part, i) => <li key={i}>
      <strong>{part.label}</strong> · {part.fact} ({Number(part.points.toFixed(1))}/{part.weight} points)
    </li>)}</ul>
  </details>;
}

function compareRows(matches: Match[]) {
  return [
    ['Match score', ...matches.map(match => match.score + '/100')],
    ['Minimum order', ...matches.map(match => match.moq + ' pieces')],
    ['Sample turnaround', ...matches.map(match => match.sampleDays + ' days')],
    ['Production lead time', ...matches.map(match => match.leadTimeDays + ' days')],
    ['Price evidence', ...matches.map(match => match.parts.find(part => part.field === 'price')?.fact || 'No price requested')],
    ['Evidence gaps', ...matches.map(match => match.gaps.join(' · ') || 'None on this brief')],
  ];
}

function deadline() {
  const date = new Date();
  let days = 0;
  while (days < 5) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (date.getUTCDay() > 0 && date.getUTCDay() < 6) days++;
  }
  return date.toISOString().slice(0, 10);
}

export function Results({ compare = false }: { compare?: boolean }) {
  const router = useRouter();
  const { value, error, refresh, setValue } = useLoad(loadResults);
  const [pending, setPending] = useState<'shortlist' | 'send' | null>(null);
  const [notice, setNotice] = useState('');
  const [selection, setSelection] = useState<Draft | null>(null);
  const draft = selection ?? value?.draft;
  const title = compare ? 'Compare factories' : 'Factory matches';

  if (!value || !draft) return <section className="brand-work">
    <BrandHeading title={title} />
    {error || !value
      ? <BrandLoadState error={error} refresh={refresh} loading="Loading factory matches…" />
      : <div className="brand-panel brand-empty"><strong>No confirmed sourcing brief</strong><p>Confirm a brief to see eligible factories.</p><Link className="brand-primary" href="/brand/find-factory">Create a brief</Link></div>}
  </section>;

  const selectedIds = draft.selected;
  const selected = value.matches.filter(match => selectedIds.includes(match.id));

  async function select(id: string) {
    if (!draft) return;
    setPending('shortlist');
    setNotice('');
    const next = selectedIds.includes(id) ? selectedIds.filter(selectedId => selectedId !== id) : [...selectedIds, id];
    setSelection({ ...draft, selected: next });
    try {
      const saved = await saveDraft({ ...draft, selected: next });
      setValue(current => current ? { ...current, draft: saved } : current);
    } catch (err) { setNotice(message(err)); refresh(); }
    finally { setSelection(null); setPending(null); }
  }

  async function send(current: Draft) {
    setPending('send');
    setNotice('');
    try {
      const requirements = current.requirements;
      const created = await write<Rfq>('/rfqs', {
        title: [requirements.quantity, requirements.material, requirements.product].filter(Boolean).join(' '),
        detail: current.text, quantity: requirements.quantity,
        target: requirements.price ? 'Under US$' + requirements.price + ' per piece' : 'Open to quotes',
        materials: requirements.material ? [requirements.material] : [], certifications: requirements.certifications,
        makerIds: selected.map(match => match.id), requirements, submissionId: current.submissionId, deadline: deadline(),
      });
      router.push('/brand/requests/' + created.id);
    } catch (err) { setNotice(message(err)); refresh(); }
    finally { setPending(null); }
  }

  return <section className="brand-work">
    <BrandHeading title={title} description={draft.text} back={compare ? { href: '/brand/matches', label: 'Edit shortlist' } : undefined}>
      <Link className="brand-secondary" href="/brand/find-factory">Start another brief</Link>
    </BrandHeading>
    {error && <BrandLoadState error={error} refresh={refresh} />}
    <div className="brand-match-layout">
      <div className="brand-flow">
        {compare ? <section className="brand-panel" aria-labelledby="brand-factory-comparison">
          <header className="brand-panel-head"><h2 id="brand-factory-comparison">Factory criteria</h2><span>{selected.length} selected</span></header>
          {selected.length > 0 ? <div className="brand-table" tabIndex={0} role="region" aria-label="Factory comparison criteria">
            <table><thead><tr><th scope="col">Criteria</th>{selected.map(match => <th scope="col" key={match.id}><Link href={'/brand/factories/' + match.id}>{match.name}</Link></th>)}</tr></thead>
              <tbody>{compareRows(selected).map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
            </table>
          </div> : <div className="brand-empty"><p>Select factories from your matching results to compare them.</p></div>}
        </section> : <>
          <p className="brand-results-summary"><strong>{value.matches.length} eligible {value.matches.length === 1 ? 'factory' : 'factories'}</strong><span>Scores use current capability and sample evidence.</span></p>
          {value.matches.length === 0 && <div className="brand-panel brand-empty"><strong>No eligible factories</strong><p>Review the must-haves or adjust the price and delivery window to broaden your search.</p></div>}
          {value.matches.map(match => <article className="brand-panel" key={match.id}>
            <header className="brand-panel-head"><h2><Link href={'/brand/factories/' + match.id}>{match.name}</Link></h2><strong className="brand-score">{match.score}/100</strong></header>
            <div className="brand-panel-body brand-flow">
              <p>{match.city}, {match.country} · Minimum {match.moq.toLocaleString('en-GB')} pieces · {match.leadTimeDays} production days</p>
              {match.gaps.length > 0 && <p className="brand-evidence-gap"><strong>Gaps</strong> {match.gaps.join(' · ')}</p>}
              <Breakdown match={match} />
            </div>
            <div className="brand-panel-foot"><label className="brand-check"><input type="checkbox" checked={selectedIds.includes(match.id)}
              disabled={pending !== null} onChange={() => select(match.id)} aria-label={'Select ' + match.name} /> Select for request</label></div>
          </article>)}
        </>}
      </div>
      <aside className="brand-panel brand-shortlist" aria-labelledby="brand-shortlist">
        <header className="brand-panel-head"><h2 id="brand-shortlist">Shortlist</h2><span>{selected.length} selected</span></header>
        <div className="brand-panel-body brand-flow">
          {selected.length > 0 ? <ul className="brand-shortlist-items">{selected.map(match => <li key={match.id}>{match.name}</li>)}</ul> : <p>Select factories to compare or invite to quote.</p>}
          {!compare && (pending ? <p role="status">{pending === 'shortlist' ? 'Saving shortlist…' : 'Sending request…'}</p> : <Link className="brand-secondary" href="/brand/compare">Compare selected factories ({selected.length})</Link>)}
          <button className="brand-primary" disabled={!selected.length || pending !== null} onClick={() => send(draft)}>Send RFQ to selected factories</button>
          {notice && <p className="brand-error" role="alert">{notice}</p>}
        </div>
      </aside>
    </div>
  </section>;
}

type Factory = {
  name: string; city: string; country: string; about: string; makes: string; materials: string[]; processes: string[];
  capacityPerMonth: number; moq: number; sampleDays: number; leadTimeDays: number;
  certifications: { name: string; issuer: string; scope?: string; validUntil?: string; check?: { status: string; on?: string } }[];
};

export function FactoryProfile({ id }: { id: string }) {
  const load = useCallback(async () => {
    const [factory, result] = await Promise.all([api<Factory>('/manufacturers/' + encodeURIComponent(id)), loadResults()]);
    return { factory, match: result.matches.find(match => match.id === id) };
  }, [id]);
  const { value, error, refresh } = useLoad(load);
  const today = new Date().toISOString().slice(0, 10);

  return <section className="brand-work">
    <BrandHeading title={value?.factory.name ?? 'Factory profile'} description={value && `${value.factory.city}, ${value.factory.country}`} back={{ href: '/brand/matches', label: 'Factory matches' }} />
    {(error || !value) && <BrandLoadState error={error} refresh={refresh} loading="Loading factory profile…" />}
    {value && <>
      <div className="brand-factory-grid">
        <section className="brand-panel" aria-labelledby="brand-capabilities">
          <header className="brand-panel-head"><h2 id="brand-capabilities">Production capabilities</h2></header>
          <div className="brand-panel-body brand-flow">
            <p>{value.factory.about}</p>
            <dl className="brand-factory-facts">
              <div><dt>Products</dt><dd>{value.factory.makes}</dd></div>
              <div><dt>Materials</dt><dd>{value.factory.materials.join(', ')}</dd></div>
              <div><dt>Processes</dt><dd>{value.factory.processes.join(', ')}</dd></div>
              <div><dt>Monthly capacity</dt><dd>{value.factory.capacityPerMonth.toLocaleString('en-GB')} units</dd></div>
              <div><dt>Minimum order</dt><dd>{value.factory.moq.toLocaleString('en-GB')} units</dd></div>
              <div><dt>Production</dt><dd>{value.factory.leadTimeDays} days</dd></div>
              <div><dt>Sampling</dt><dd>{value.factory.sampleDays} days</dd></div>
            </dl>
          </div>
        </section>
        {value.match && <section className="brand-panel" aria-labelledby="brand-factory-score">
          <header className="brand-panel-head"><h2 id="brand-factory-score">Match score</h2><strong className="brand-score">{value.match.score}/100</strong></header>
          <div className="brand-panel-body"><Breakdown match={value.match} /></div>
        </section>}
      </div>
      <section className="brand-panel" aria-labelledby="brand-factory-evidence">
        <header className="brand-panel-head"><h2 id="brand-factory-evidence">Demo certificate evidence</h2></header>
        {value.factory.certifications.length > 0 ? <ul className="brand-list">{value.factory.certifications.map((certificate, i) => <li className="brand-certificate" key={certificate.name + i}>
          <strong>{certificate.name}</strong>
          <p>{certificate.scope || certificate.issuer} · {certificate.validUntil && certificate.validUntil < today ? 'expired' : certificate.check?.status || 'self-reported'}</p>
          <small>{[certificate.validUntil && `Valid until ${certificate.validUntil}`, certificate.check?.on && `Reviewed ${certificate.check.on}`].filter(Boolean).join(' · ')}</small>
        </li>)}</ul> : <div className="brand-empty"><p>No certificate on file.</p></div>}
      </section>
    </>}
  </section>;
}
