import { useEffect, useState } from 'react';
import { api, fmtMoney, certLabel } from './api.js';
import { go, useApp } from './App.jsx';
import { materialPhoto } from './photos.js';
import { CertState, Loading, State } from './parts.jsx';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not given');
const place = (x) => (x.city === x.country ? x.city : `${x.city}, ${x.country}`);
const certState = (c) => (c.validUntil && new Date(c.validUntil) < new Date() ? 'expired' : c.check?.status || 'given');
const LEVEL = { documented: 'Documented', 'self-declared': 'Self-declared', unknown: 'Not known' };

export default function Profile({ kind, id }) {
  const { user, notify, track } = useApp();
  const [p, setP] = useState(null);
  const [docs, setDocs] = useState([]);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState('');
  const load = () => {
    setError('');
    api.get(kind === 'maker' ? `/manufacturers/${id}` : `/brands/${id}`).then(setP).catch((e) => setError(e.status === 404 ? 'This company isn’t on Meridian Loop.' : e.message));
    api.get(`/companies/${id}/documents`).then(setDocs).catch(() => setDocs([]));
  };
  useEffect(() => { setP(null); load(); track('profile_view', id); }, [kind, id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function check(cert) {
    setChecking(cert);
    try { const r = await api.post('/certificates/check', { makerId: id, cert }); notify(r.certificate.check.status === 'checked' ? `${cert} confirmed in the register.` : `${cert} was not found in the register.`); load(); }
    catch (e) { notify(e.message); }
    setChecking('');
  }

  const back = <p className="shop-crumbs"><a href="#" onClick={(e) => { e.preventDefault(); history.length > 1 ? history.back() : (window.location.hash = '/'); }}>Back</a></p>;
  if (error) return <div className="wrap">{back}<div className="shop-note" role="alert"><h1>{error}</h1></div></div>;
  if (!p) return <div className="wrap">{back}<Loading /></div>;

  const subject = kind === 'maker' ? 'Enquiry from Meridian Loop' : `${p.name} on Meridian Loop`;
  const canCheck = user && (user.role === 'team' || user.id === id);
  const quoteHref = `#/quotes/new?makers=${id}`;
  return (
    <div className="wrap">
      {back}
      <div className="profile-head">
        <div>
          <h1>{p.name}</h1>
          <p className="muted">{kind === 'maker' ? 'Manufacturer' : 'Clothing brand'} in {place(p)}, since {p.founded}</p>
          {kind === 'maker' && (
            <div className="states">
              {p.dppReady && <State mark="checked">Passport-ready</State>}
              {p.certifications.some((c) => certState(c) === 'checked') && <State mark="checked">Certificates checked</State>}
              {p.certifications.some((c) => ['expired', 'not-found'].includes(certState(c))) && <State alert>A certificate needs attention</State>}
              {p.whatsapp && <State>Replies on WhatsApp</State>}
            </div>
          )}
          <p className="lede">{p.about}</p>
        </div>
        <aside className="box contact" aria-label="Contact">
          <span className="where">Contact</span>
          <b>{p.contact}</b>
          {kind === 'maker' && p.languages && <span className="where">Speaks {p.languages.join(', ')}</span>}
          <div className="btn-row">
            {kind === 'maker' && user?.role === 'brand' && <a className="btn btn--dark" href={quoteHref}>Request a quote</a>}
            {kind === 'maker' && !user && <a className="btn btn--dark" href={`#/signin?next=${encodeURIComponent(quoteHref.slice(1))}`}>Sign in to request a quote</a>}
            {p.email && <a className={kind === 'maker' && user?.role !== 'maker' ? 'btn btn--line' : 'btn btn--dark'} href={`mailto:${p.email}?subject=${encodeURIComponent(subject)}`} onClick={() => track('enquiry', id)}>Email {p.contact.split(' ')[0]}</a>}
            {kind === 'maker' && p.whatsapp && <a className="shop-text" href={`#/whatsapp?as=${id}`}>Ask on WhatsApp</a>}
          </div>
        </aside>
      </div>
      {(() => {
        const ph = materialPhoto(kind === 'maker' ? `${p.makes} ${p.materials.join(' ')}` : p.needs.map((n) => `${n.title} ${n.materials.join(' ')}`).join(' '));
        const own = docs.find((d) => d.kind === 'photo' && d.type.startsWith('image/'));
        return own ? (
          <figure className="photo"><div className="shop-photo"><img src={`/api/documents/${own.id}`} alt={own.name} /></div><figcaption>{own.name}</figcaption></figure>
        ) : (
          <figure className="photo">
            <div className="shop-photo" data-slot="company"><img src={ph.src} srcSet={ph.srcSet} sizes="(min-width: 90rem) 83rem, 100vw" alt={ph.alt} style={{ objectPosition: ph.position }} /></div>
            <figcaption>Stand-in photograph of {ph.subject}, shown until {p.name} adds its own. Photo: <a href={ph.page} rel="noopener">{ph.credit}</a>, {ph.license}.</figcaption>
          </figure>
        );
      })()}

      {kind === 'maker' ? (
        <>
          <section className="section">
            <h2>What they make and on what terms</h2>
            <dl className="shop-spec">
              <div><dt>Products</dt><dd>{p.makes}</dd></div>
              <div><dt>Materials</dt><dd>{p.materials.join(', ')}</dd></div>
              <div><dt>Processes</dt><dd>{p.processes.length ? p.processes.join(', ') : 'Not listed'}</dd></div>
              <div><dt>Price</dt><dd className="num">{p.priceRange ? `${fmtMoney(p.priceRange.from)} to ${fmtMoney(p.priceRange.to)} a ${p.priceRange.unit}` : 'On request'}</dd></div>
              <div><dt>Minimum order</dt><dd className="num">{p.moq.toLocaleString()} units, {p.moqPerColour?.toLocaleString()} a colour</dd></div>
              <div><dt>Lead time</dt><dd className="num">{p.leadTimeDays} days</dd></div>
              <div><dt>Samples</dt><dd className="num">{p.sampleCost != null ? `${fmtMoney(p.sampleCost)}, ready in ${p.sampleDays} days` : 'On request'}</dd></div>
              <div><dt>Capacity</dt><dd className="num">{p.capacityPerMonth?.toLocaleString()} units a month</dd></div>
              <div><dt>Shipping terms</dt><dd>{(p.incoterms || []).join(', ')}</dd></div>
            </dl>
          </section>
          {p.traceability && (
            <section className="section">
              <h2>Traceability, fibre to garment</h2>
              <ol className="trace">{p.traceability.map((t) => <li key={t.stage}><b>{t.stage}</b><State mark={t.level === 'documented' ? 'checked' : undefined}>{LEVEL[t.level]}</State></li>)}</ol>
              <p className="shop-fine">{p.dppReady ? 'Every stage is documented and a fibre certificate is confirmed in its register, so this manufacturer can supply the data an EU digital product passport needs.' : 'Not every stage is documented yet, so a digital product passport would have gaps.'}</p>
            </section>
          )}
          {p.certifications.length > 0 && (
            <section className="section">
              <h2>Certificates</h2>
              <div className="shop-table"><table className="certs">
                <thead><tr><th>Standard</th><th>Issued by</th><th>Valid until</th><th>Status</th>{canCheck && <th><span className="sr">Action</span></th>}</tr></thead>
                <tbody>{p.certifications.map((c) => { const st = certState(c); return (
                  <tr key={c.name}><td>{c.name}</td><td>{c.issuer}</td><td>{fmtDate(c.validUntil)}</td>
                    <td><CertState state={st}>{certLabel[st]}{c.check?.on && st !== 'expired' && <span className="where"> {fmtDate(c.check.on)}</span>}</CertState></td>
                    {canCheck && <td>{c.siteId ? <a className="shop-text" href={user.role === 'team' ? '/staff' : '/factory/certificates'}>Site evidence</a> : st !== 'expired' && <button type="button" className="shop-text" disabled={checking === c.name} onClick={() => check(c.name)}>{checking === c.name ? 'Checking' : 'Check demo record'}</button>}</td>}
                  </tr>); })}</tbody>
              </table></div>
            </section>
          )}
        </>
      ) : (
        <>
          <section className="section">
            <h2>What they’re looking for</h2>
            <div className="needs">
              {p.needs.map((n) => (
                <article key={n.title} className="match">
                  <h3>{n.title}</h3>
                  {n.detail && <p className="match__makes">{n.detail}</p>}
                  <dl><div><dt>Quantity</dt><dd className="num">{n.quantity.toLocaleString()}</dd></div><div><dt>Target</dt><dd className="num">{n.target}</dd></div>{n.countries.length > 0 && <div><dt>Prefers</dt><dd>{n.countries.join(', ')}</dd></div>}</dl>
                  {(n.materials.length > 0 || n.certifications.length > 0) && <p className="where">{[...n.materials, ...n.certifications].join(', ')}</p>}
                  <a className="shop-text" href={`#/?q=${encodeURIComponent(`${n.title}, ${n.quantity} units${n.certifications.length ? `, ${n.certifications.join(' ')}` : ''}`)}`}>Find manufacturers for this</a>
                </article>
              ))}
            </div>
          </section>
          <section className="section">
            <h2>About the brand</h2>
            <dl className="shop-spec">
              <div><dt>Sells</dt><dd>{p.sells}</dd></div>
              {p.values.length > 0 && <div><dt>Cares about</dt><dd>{p.values.join(', ')}</dd></div>}
            </dl>
          </section>
        </>
      )}
      {docs.length > 0 && (
        <section className="section">
          <h2>Documents</h2>
          <ul className="doc-list">{docs.map((d) => <li key={d.id}><a className="shop-text" href={`/api/documents/${d.id}`} target="_blank" rel="noopener">{d.name}</a><span className="where">{d.kind}</span></li>)}</ul>
        </section>
      )}
    </div>
  );
}
