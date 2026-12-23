'use client';

import Link from 'next/link';
import type { FormEvent } from 'react';
import { write } from '../../shared/http';
import { evidenceLabels } from '../../shared/evidence';
import { certState } from '../../data/enrich';
import { DeskFeedback, DeskHeading, DeskLoadState, DeskProfileCard, formatDate, place, useAction, useLoad } from '../../components/desk';
import { getMe } from './data';
import type { Certificate, EvidenceStatus, FactoryRecord } from './types';

// Certificates grouped by production site. Certificates recorded before sites existed cover the whole factory.
function bySite(factory: FactoryRecord) {
  const groups = (factory.sites ?? []).map(site => ({ id: site.id, name: site.name, processes: site.processes, certificates: factory.certifications.filter(c => c.siteId === site.id) }));
  const unsited = factory.certifications.filter(c => !groups.some(g => g.id === c.siteId));
  return unsited.length ? [...groups, { id: 'factory', name: 'Whole factory', processes: [], certificates: unsited }] : groups;
}

function CertificateList({ certificates, notes }: { certificates: Certificate[]; notes?: boolean }) {
  if (!certificates.length) return <div className="desk-empty"><p>No certificates recorded for this site.</p></div>;
  return <ul className="desk-list">{certificates.map(c => {
    const state = certState(c) as EvidenceStatus;
    return <li key={c.name} className="factory-certificate">
      <span>
        <strong>{c.name}</strong>
        <small>{c.issuer} · {c.scope || 'Scope not recorded'}</small>
        {notes && c.check?.note && <small>Reviewer note: {c.check.note}</small>}
      </span>
      <span>
        <span className="desk-status" data-state={state}>{evidenceLabels[state]}</span>
        <small>{c.validUntil ? 'Expires ' + formatDate(c.validUntil) : 'No expiry recorded'}</small>
      </span>
    </li>;
  })}</ul>;
}

export function Sites() {
  const { value, error, refresh } = useLoad(getMe);
  return <section className="desk-work">
    <DeskHeading title="Production sites" description="What each site makes and the evidence brands see for it." />
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading your sites…" />}
    {value && bySite(value.company).map(site => <section key={site.id} className="desk-panel" aria-labelledby={'site-' + site.id}>
      <header className="desk-panel-head"><h2 id={'site-' + site.id}>{site.name}</h2><span>{place(value.company)}</span></header>
      <dl className="desk-summary">
        {site.processes.length > 0 && <div><dt>Processes</dt><dd>{site.processes.join(', ')}</dd></div>}
        <div><dt>Materials</dt><dd>{value.company.materials.join(', ')}</dd></div>
        <div><dt>Certificates</dt><dd>{site.certificates.length}</dd></div>
      </dl>
      <CertificateList certificates={site.certificates} />
      <div className="desk-panel-foot"><Link className="desk-secondary" href="/factory/certificates">Manage certificates</Link></div>
    </section>)}
    {value && !bySite(value.company).length && <div className="desk-panel desk-empty"><strong>No production sites on file</strong><p>Sites appear here once they are added to your factory record.</p></div>}
  </section>;
}

export function Certificates() {
  const { value, error, refresh } = useLoad(getMe);
  const action = useAction();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget, data = Object.fromEntries(new FormData(form));
    void action.run(async () => { await write('/me/certificates', data); form.reset(); refresh(); }, 'Submitted for staff review.');
  }
  return <section className="desk-work">
    <DeskHeading title="Site certificates" description="Sample records for the demo. Staff review each one against the activity covered at the site." />
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading your certificates…" />}
    {value && <>
      {bySite(value.company).map(site => <section key={site.id} className="desk-panel" aria-labelledby={'certificates-' + site.id}>
        <header className="desk-panel-head"><h2 id={'certificates-' + site.id}>{site.name}</h2><span>{site.certificates.length}</span></header>
        <CertificateList certificates={site.certificates} notes />
      </section>)}
      {!!value.company.sites?.length && <form className="desk-panel" onSubmit={submit} aria-labelledby="certificate-submit">
        <header className="desk-panel-head"><h2 id="certificate-submit">Submit a certificate for review</h2></header>
        <fieldset className="desk-panel-body desk-form desk-form-grid factory-fieldset" disabled={action.busy}>
          <label>Site<select name="siteId">{value.company.sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Certificate name<input name="name" required maxLength={80} /></label>
          <label>Issuer<input name="issuer" required maxLength={100} /></label>
          <label>Scope of activity<input name="scope" required maxLength={180} /></label>
          <label>Expiry date<input type="date" name="validUntil" required /></label>
        </fieldset>
        <div className="desk-panel-foot desk-actions">
          <button className="desk-primary" disabled={action.busy}>{action.busy ? 'Submitting…' : 'Submit for review'}</button>
          <DeskFeedback notice={action.notice} error={action.error} />
        </div>
      </form>}
    </>}
  </section>;
}

export function Profile() {
  const { value, error, refresh } = useLoad(getMe);
  return <section className="desk-work">
    <DeskHeading title="Factory profile" description="Brands see these details and trade terms when they match and compare factories." />
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading your factory profile…" />}
    {value && <div className="desk-profile-grid">
      <DeskProfileCard company={value.company} label="Factory identity" />
      <ProfileForm key={value.company.id} factory={value.company} />
    </div>}
  </section>;
}

function ProfileForm({ factory }: { factory: FactoryRecord }) {
  const { busy, notice, error, run } = useAction();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    void run(() => write('/me/profile', data, 'PATCH'), 'Profile saved.');
  }
  return <form onSubmit={submit} className="desk-panel">
    <header className="desk-panel-head"><h2>Factory details</h2></header>
    <div className="desk-panel-body desk-form">
      <label>About the factory<textarea name="about" required defaultValue={factory.about} maxLength={800} /></label>
      <label>Products made<input name="makes" required defaultValue={factory.makes} maxLength={200} /></label>
      <label>Materials (comma separated)<input name="materials" required defaultValue={factory.materials.join(', ')} /></label>
      <label>Processes (comma separated)<input name="processes" defaultValue={factory.processes.join(', ')} /></label>
    </div>
    <div className="desk-panel-body desk-form desk-form-grid factory-terms-form">
      <label>Minimum order (pieces)<input name="moq" type="number" inputMode="numeric" min="1" max="1000000" required defaultValue={factory.moq} /></label>
      <label>Monthly capacity (pieces)<input name="capacityPerMonth" type="number" inputMode="numeric" min="1" max="100000000" required defaultValue={factory.capacityPerMonth} /></label>
      <label>Production time (days)<input name="leadTimeDays" type="number" inputMode="numeric" min="1" max="365" required defaultValue={factory.leadTimeDays} /></label>
      <label>Sample time (days)<input name="sampleDays" type="number" inputMode="numeric" min="1" max="120" required defaultValue={factory.sampleDays} /></label>
      <label>Sample cost (US$)<input name="sampleCost" type="number" inputMode="decimal" min="0" step=".01" required defaultValue={factory.sampleCost} /></label>
    </div>
    <div className="desk-panel-foot desk-actions">
      <button className="desk-primary" disabled={busy}>{busy ? 'Saving profile…' : 'Save profile'}</button>
      <DeskFeedback notice={notice} error={error} />
    </div>
  </form>;
}
