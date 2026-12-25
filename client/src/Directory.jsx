import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { go } from './App.jsx';
import { materialPhoto } from './photos.js';
import MapDialog from './MapDialog.jsx';
import { Loading, Segment } from './parts.jsx';

const place = (x) => (x.city === x.country ? x.city : `${x.city}, ${x.country}`);

export default function Directory({ tab }) {
  const [makers, setMakers] = useState(null);
  const [brands, setBrands] = useState(null);
  const [country, setCountry] = useState('All');
  const [q, setQ] = useState('');
  const [only, setOnly] = useState([]);
  const flip = (k) => setOnly((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]));
  const [mapOpen, setMapOpen] = useState(false);
  const [error, setError] = useState('');
  const load = () => { setError(''); api.get('/manufacturers').then(setMakers).catch((e) => setError(e.message)); api.get('/brands').then(setBrands).catch((e) => setError(e.message)); };
  useEffect(load, []);
  useEffect(() => { setCountry('All'); setQ(''); setOnly([]); }, [tab]);

  const list = tab === 'brands' ? brands : makers;
  const countries = list ? ['All', ...[...new Set(list.map((x) => x.country))].sort()] : [];
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = useMemo(() => (list || []).filter((x) => {
    if (country !== 'All' && x.country !== country) return false;
    if (only.includes('checked') && !(x.certifications || []).some((c) => c.check?.status === 'checked' && !(c.validUntil && new Date(c.validUntil) < new Date()))) return false;
    if (only.includes('dpp') && !x.dppReady) return false;
    if (only.includes('whatsapp') && !x.whatsapp) return false;
    if (only.includes('small') && !(x.moq <= 100)) return false;
    if (!words.length) return true;
    const hay = [x.name, x.city, x.country, x.makes, x.sells, ...(x.materials || []), ...(x.certifications || []).map((c) => c.name), ...(x.needs || []).map((n) => n.title)].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  }), [list, country, q, only]); // eslint-disable-line react-hooks/exhaustive-deps

  // Shape the cards like search results so the map can show them.
  const forMap = shown.map((x) => (tab === 'brands'
    ? { ...x, type: 'brand', place: place(x), need: x.needs[0] || { title: x.sells } }
    : { ...x, type: 'maker', place: place(x) }));

  return (
    <div className="wrap">
      <div className="page-head">
        <div>
          <h1>Directory</h1>
          <p className="lede">{makers && brands ? `${makers.length} manufacturers and ${brands.length} brands on Meridian Loop.` : 'Everyone on Meridian Loop.'}</p>
        </div>
        <Segment label="Show" options={[['makers', 'Manufacturers'], ['brands', 'Brands']]} value={tab} onChoose={(k) => go(k === 'brands' ? '/directory?tab=brands' : '/directory')} />
      </div>

      <div className="dir-tools">
        <label className="field">
          <span className="sr">Filter the directory</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === 'brands' ? 'Filter by name, product or city' : 'Filter by name, material or certification'} />
        </label>
        {shown.length > 0 && <button type="button" className="shop-chip" onClick={() => setMapOpen(true)}>Show {shown.length} on map</button>}
      </div>
      <div className="shop-types" role="group" aria-label="Country">
        {countries.map((c) => <button type="button" key={c} className="shop-chip" aria-pressed={country === c} onClick={() => setCountry(c)}>{c}</button>)}
      </div>
      {tab !== 'brands' && <div className="shop-filters" role="group" aria-label="Only show">
        {[['checked', 'Certificates checked'], ['dpp', 'Passport-ready'], ['whatsapp', 'On WhatsApp'], ['small', 'Runs of 100 or fewer']].map(([k, label]) => <button type="button" key={k} className="shop-chip" aria-pressed={only.includes(k)} onClick={() => flip(k)}>{label}</button>)}
      </div>}

      {error && !list ? (
        <div className="notice" role="alert"><p>{error}</p><button type="button" className="shop-text" onClick={load}>Try again</button></div>
      ) : !list ? <Loading rows={8} /> : shown.length === 0 ? (
        <div className="empty-state">
          <p>Nobody matches “{q}”{country !== 'All' ? ` in ${country}` : ''}.</p>
          <button type="button" className="shop-text" onClick={() => { setQ(''); setCountry('All'); }}>Clear the filters</button>
        </div>
      ) : (
        <div className="dir-grid">
          {shown.map((x) => {
            const ph = materialPhoto(tab === 'brands' ? x.needs.map((n) => n.title).join(' ') : `${x.makes} ${x.materials.join(' ')}`);
            return tab === 'brands' ? (
              <a key={x.id} className="tile tile--wide" href={`#/b/${x.id}`}>
                <div className="tile__media"><img src={ph.src} alt="" loading="lazy" style={{ objectPosition: ph.position }} /></div>
                <div className="tile__head"><h2><span>{x.name}</span></h2></div>
                <p className="tile__facts">{place(x)}</p>
                <p>{x.sells}</p>
                <ul className="tile__facts">{x.needs.slice(0, 2).map((n) => <li key={n.title}>Wants {n.title.toLowerCase()}</li>)}</ul>
              </a>
            ) : (
              <a key={x.id} className="tile tile--wide" href={`#/m/${x.id}`}>
                <div className="tile__media"><img src={ph.src} alt="" loading="lazy" style={{ objectPosition: ph.position }} /></div>
                <div className="tile__head"><h2><span>{x.name}</span></h2></div>
                <p className="tile__facts">{place(x)}</p>
                <p>{x.makes}</p>
                <p className="tile__facts"><span className="num">{x.moq.toLocaleString()}</span> min, <span className="num">{x.leadTimeDays}</span> days</p>
                {x.certifications.length > 0 && <p className="tile__facts">{x.certifications.slice(0, 3).map((c) => c.name).join(', ')}</p>}
              </a>
            );
          })}
        </div>
      )}
      <MapDialog open={mapOpen} onClose={() => setMapOpen(false)} matches={forMap} title={`${shown.length} ${tab === 'brands' ? 'brands' : 'manufacturers'}${country !== 'All' ? ` in ${country}` : ''}`} />
    </div>
  );
}
