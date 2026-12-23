'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { write } from '../../shared/http';
import { evidenceLabels } from '../../shared/evidence';
import { capabilityFacts, termFacts } from '../../shared/factory';
import { DeskFacts, DeskFeedback, DeskHeading, DeskLoadState, DeskProfileCard, dollars, formatDate, place, useAction, useLoad } from '../../components/desk';
import { certificateState, getMe } from './data';
import type { Certificate, FactoryRecord } from './types';

type SiteGroup = { id: string; name: string; processes: string[]; certificates: Certificate[] };

// Certificates grouped by production site. Certificates recorded before sites existed cover the whole factory.
function bySite(factory: FactoryRecord): SiteGroup[] {
  const groups = (factory.sites ?? []).map(site => ({ id: site.id, name: site.name, processes: site.processes, certificates: factory.certifications.filter(c => c.siteId === site.id) }));
  const unsited = factory.certifications.filter(c => !groups.some(g => g.id === c.siteId));
  return unsited.length ? [...groups, { id: 'factory', name: 'Whole factory', processes: factory.processes, certificates: unsited }] : groups;
}

const priceRange = ({ priceRange: p }: FactoryRecord) => (p.from === p.to ? dollars(p.from) : `${dollars(p.from)} to ${dollars(p.to)}`) + ' a ' + p.unit;
const listed = (items?: string[]) => items?.length ? items.join(', ') : 'Not recorded';

function CertificateList({ certificates, notes }: { certificates: Certificate[]; notes?: boolean }) {
  if (!certificates.length) return <div className="desk-empty"><p>No certificates recorded for this site.</p></div>;
  return <ul className="desk-list">{certificates.map(c => {
    const state = certificateState(c);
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

function SitePanels({ factory, prefix, notes }: { factory: FactoryRecord; prefix: string; notes?: boolean }) {
  return <>{bySite(factory).map(site => <section key={site.id} className="desk-panel" aria-labelledby={prefix + site.id}>
    <header className="desk-panel-head"><h2 id={prefix + site.id}>{site.name}</h2><span>{site.certificates.length}</span></header>
    <CertificateList certificates={site.certificates} notes={notes} />
  </section>)}</>;
}

// F-03: the factory's page as brands read it, printable as a PDF.
export function MyPage() {
  const { value, error, refresh } = useLoad(getMe);
  const factory = value?.company;
  return <section className="desk-work factory-cv">
    <DeskHeading title="My page" description="How brands see your factory when they match and compare factories. Save it as a PDF to send to a brand.">
      <Link className="desk-secondary" href="/factory/profile">Edit details</Link>
      <button type="button" className="desk-primary" onClick={() => window.print()}>Save as PDF</button>
    </DeskHeading>
    {(error || !factory) && <DeskLoadState error={error} refresh={refresh} loading="Loading your page…" />}
    {factory && <>
      <div className="desk-profile-grid">
        <DeskProfileCard company={factory} label="Factory identity" />
        <section className="desk-panel" aria-labelledby="cv-about">
          <header className="desk-panel-head"><h2 id="cv-about">About the factory</h2>{factory.founded && <span>Since {factory.founded}</span>}</header>
          <div className="desk-panel-body factory-brief">
            <p>{factory.about}</p>
            <DeskFacts rows={[...capabilityFacts(factory), ['Export countries', listed(factory.destinations)], ['Languages', listed(factory.languages)], ['Trade terms', listed(factory.incoterms)]]} />
          </div>
        </section>
      </div>
      <section className="desk-panel" aria-labelledby="cv-terms">
        <header className="desk-panel-head"><h2 id="cv-terms">Production terms</h2><span>Your declaration</span></header>
        <DeskFacts className="desk-panel-body" rows={[...termFacts(factory), ['Sample cost', dollars(factory.sampleCost)], ['Price range', priceRange(factory)]]} />
      </section>
      {!!factory.traceability?.length && <section className="desk-panel" aria-labelledby="cv-trace">
        <header className="desk-panel-head"><h2 id="cv-trace">Traceability</h2></header>
        <DeskFacts className="desk-panel-body" rows={factory.traceability.map(t => [t.stage, t.level.charAt(0).toUpperCase() + t.level.slice(1)])} />
      </section>}
      <SitePanels factory={factory} prefix="cv-site-" />
    </>}
  </section>;
}

export function Sites() {
  const { value, error, refresh } = useLoad(getMe);
  return <section className="desk-work">
    <DeskHeading title="Production sites" description="What each site makes, its terms and the evidence brands see for it." />
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading your sites…" />}
    {value && bySite(value.company).map(site => <section key={site.id} className="desk-panel" aria-labelledby={'site-' + site.id}>
      <header className="desk-panel-head"><h2 id={'site-' + site.id}>{site.name}</h2><span>{place(value.company)}</span></header>
      <DeskFacts className="desk-panel-body" rows={[
        ['Processes', listed(site.processes)], ['Materials', listed(value.company.materials)],
        ...termFacts(value.company), ['Sample cost', dollars(value.company.sampleCost)],
      ]} />
      <p className="desk-panel-body desk-muted factory-note">Capacity, minimum order, timings and sample cost are recorded for the whole factory.</p>
      <CertificateList certificates={site.certificates} />
      <div className="desk-panel-foot"><Link className="desk-secondary" href="/factory/certificates">Manage certificates</Link></div>
    </section>)}
    {value && !bySite(value.company).length && <div className="desk-panel desk-empty"><strong>No production sites on file</strong><p>Sites appear here once they are added to your factory record.</p></div>}
  </section>;
}

type Draft = { siteId: string; name: string; issuer: string; scope: string; validUntil: string; file: string };
const standards: [RegExp, string, string][] = [
  [/gots|organic/i, 'GOTS', 'Control Union'],
  [/grs|recycl/i, 'Global Recycled Standard', 'Control Union'],
  [/oeko/i, 'OEKO-TEX Standard 100', 'Hohenstein'],
  [/fair/i, 'Fair Trade Textile', 'Fairtrade International'],
  [/sa.?8000/i, 'SA8000', 'Social Accountability International'],
];

// F-05 demo stand-in for reading a certificate photo: the file stays in the browser. It takes the standard named
// in the file name, or else the first one this site does not hold yet, and proposes a two-year expiry.
function sampleRead(file: File, site: SiteGroup): Draft {
  const held = new Set(site.certificates.map(c => c.name.toLowerCase()));
  const [, name, issuer] = standards.find(([pattern]) => pattern.test(file.name)) ?? standards.find(([, n]) => !held.has(n.toLowerCase())) ?? standards[0];
  const expiry = new Date();
  expiry.setFullYear(expiry.getFullYear() + 2);
  return { siteId: site.id, name, issuer, scope: 'Garment manufacturing at ' + site.name, validUntil: expiry.toISOString().slice(0, 10), file: file.name };
}

export function Certificates() {
  const { value, error, refresh } = useLoad(getMe);
  const action = useAction();
  const [draft, setDraft] = useState<Draft | null>(null);
  const sites = value ? bySite(value.company).filter(site => site.id !== 'factory') : [];
  function read(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0], form = event.currentTarget.form;
    const site = form && sites.find(s => s.id === new FormData(form).get('siteId'));
    if (file && site) setDraft(sampleRead(file, site));
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget, data = Object.fromEntries(new FormData(form));
    void action.run(async () => { await write('/me/certificates', data); form.reset(); setDraft(null); refresh(); }, 'Submitted for staff review.');
  }
  return <section className="desk-work">
    <DeskHeading title="Site certificates" description="Sample records for the demo. Staff review each one against the activity covered at the site." />
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading your certificates…" />}
    {value && <>
      <SitePanels factory={value.company} prefix="certificates-" notes />
      {sites.length > 0 && <form className="desk-panel" onSubmit={submit} aria-labelledby="certificate-submit">
        <header className="desk-panel-head"><h2 id="certificate-submit">Submit a certificate for review</h2></header>
        <fieldset className="desk-panel-body desk-form factory-fieldset" disabled={action.busy}>
          <label>Photo of the certificate<input type="file" accept="image/*,application/pdf" onChange={read} /></label>
          {draft && <p className="factory-callout">Sample read for the demo: {draft.file} was not uploaded or read. Check every field before you submit.</p>}
        </fieldset>
        <fieldset key={draft?.file ?? 'blank'} className="desk-panel-body desk-form desk-form-grid factory-fieldset" disabled={action.busy}>
          <label>Site<select name="siteId" defaultValue={draft?.siteId}>{sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Certificate name<input name="name" required maxLength={80} defaultValue={draft?.name} /></label>
          <label>Issuer<input name="issuer" required maxLength={100} defaultValue={draft?.issuer} /></label>
          <label>Scope of activity<input name="scope" required maxLength={180} defaultValue={draft?.scope} /></label>
          <label>Expiry date<input type="date" name="validUntil" required defaultValue={draft?.validUntil} /></label>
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
    <DeskHeading title="Factory profile" description="Brands see these details and trade terms when they match and compare factories.">
      <Link className="desk-secondary" href="/factory/my-page">View my page</Link>
    </DeskHeading>
    {(error || !value) && <DeskLoadState error={error} refresh={refresh} loading="Loading your factory profile…" />}
    {value && <div className="desk-profile-grid">
      <DeskProfileCard company={value.company} label="Factory identity" />
      <ProfileForm key={value.company.id} factory={value.company} />
    </div>}
  </section>;
}

const tradeTerms = ['EXW', 'FOB', 'CIF', 'DAP', 'DDP'];

function ProfileForm({ factory }: { factory: FactoryRecord }) {
  const { busy, notice, error, run } = useAction();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = { ...Object.fromEntries(form), incoterms: form.getAll('incoterms') };
    void run(() => write('/me/profile', data, 'PATCH'), 'Profile saved.');
  }
  return <form onSubmit={submit} className="desk-panel">
    <header className="desk-panel-head"><h2>Factory details</h2></header>
    <div className="desk-panel-body desk-form">
      <label>About the factory<textarea name="about" required defaultValue={factory.about} maxLength={800} /></label>
      <label>Products made<input name="makes" required defaultValue={factory.makes} maxLength={200} /></label>
      <label>Materials (comma separated)<input name="materials" required defaultValue={factory.materials.join(', ')} /></label>
      <label>Processes (comma separated)<input name="processes" defaultValue={factory.processes.join(', ')} /></label>
      <label>Languages (comma separated)<input name="languages" defaultValue={factory.languages.join(', ')} /></label>
    </div>
    <div className="desk-panel-body desk-form desk-form-grid factory-terms-form">
      <label>Minimum order (pieces)<input name="moq" type="number" inputMode="numeric" min="1" max="1000000" required defaultValue={factory.moq} /></label>
      <label>Monthly capacity (pieces)<input name="capacityPerMonth" type="number" inputMode="numeric" min="1" max="100000000" required defaultValue={factory.capacityPerMonth} /></label>
      <label>Production time (days)<input name="leadTimeDays" type="number" inputMode="numeric" min="1" max="365" required defaultValue={factory.leadTimeDays} /></label>
      <label>Sample time (days)<input name="sampleDays" type="number" inputMode="numeric" min="1" max="120" required defaultValue={factory.sampleDays} /></label>
      <label>Sample cost (US$)<input name="sampleCost" type="number" inputMode="decimal" min="0" step=".01" required defaultValue={factory.sampleCost} /></label>
      <label>Lowest price (US$)<input name="priceFrom" type="number" inputMode="decimal" min=".1" max="10000" step=".01" required defaultValue={factory.priceRange.from} /></label>
      <label>Highest price (US$)<input name="priceTo" type="number" inputMode="decimal" min=".1" max="10000" step=".01" required defaultValue={factory.priceRange.to} /></label>
      <label>Priced per<select name="priceUnit" defaultValue={factory.priceRange.unit}><option value="piece">Piece</option><option value="metre">Metre</option></select></label>
    </div>
    <div className="desk-panel-body desk-form factory-terms-form" role="group" aria-labelledby="factory-trade-terms">
      <p id="factory-trade-terms" className="factory-legend">Trade terms you offer</p>
      <div className="factory-checks">{tradeTerms.map(term => <label key={term} className="desk-check">
        <input type="checkbox" name="incoterms" value={term} defaultChecked={factory.incoterms.includes(term)} /> {term}
      </label>)}</div>
    </div>
    <div className="desk-panel-foot desk-actions">
      <button className="desk-primary" disabled={busy}>{busy ? 'Saving profile…' : 'Save profile'}</button>
      <DeskFeedback notice={notice} error={error} />
    </div>
  </form>;
}
