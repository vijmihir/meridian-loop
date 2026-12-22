'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Product } from '../../shared/product';
import { reason } from './parts';

class FieldError extends Error { fields: string[]; constructor(message: string, fields: string[]) { super(message); this.fields = fields; } }
export async function send<T>(path: string, data: object): Promise<T> {
  const res = await fetch('/api' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new FieldError(body?.error || 'The request could not be completed.', body?.fields || []);
  return body as T;
}

export function BulkForm({ p, size, close }: { p: Product; size: string; close: () => void }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [bad, setBad] = useState<string[]>([]), [sent, setSent] = useState('');
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => { if (sent) done.current?.focus({ preventScroll: true }); }, [sent]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)); setBusy(true); setError(''); setBad([]);
    try {
      await send('/products/' + p.slug + '/bulk-request', { business: d.business, email: d.email, quantity: Number(d.quantity), note: d.note, ...(size && { size }) });
      setSent(Number(d.quantity).toLocaleString('en'));
    } catch (err) { setError(reason(err)); setBad((err as FieldError).fields || []); } finally { setBusy(false); }
  }
  if (sent) return <div className="shop-sent" role="status" tabIndex={-1} ref={done}><strong>Sent to {p.brandName}</strong><p>Your request for {sent} × {p.name}{size && ' in ' + size} is in its inbox. The brand replies to you by email.</p><button type="button" className="shop-text" onClick={close}>Ask again</button></div>;
  const invalid = (k: string) => bad.includes(k) || undefined;
  return <form className="shop-bulk" onSubmit={submit}><h2>Ask {p.brandName} for a bulk price</h2>
    <label className="field">Business name<input name="business" required minLength={2} maxLength={80} autoComplete="organization" autoFocus aria-invalid={invalid('business')} /></label>
    <label className="field">Work email<input name="email" type="email" required maxLength={120} autoComplete="email" aria-invalid={invalid('email')} /></label>
    <label className="field">How many pieces? 20 or more{size && ', size ' + size}<input name="quantity" type="number" inputMode="numeric" required min={20} max={100000} step={1} defaultValue={100} aria-invalid={invalid('quantity')} /></label>
    <label className="field">Anything else? (optional)<textarea name="note" maxLength={400} rows={3} /></label>
    <div className="btn-row"><button type="submit" className="btn btn--primary" disabled={busy}>{busy ? 'Sending' : 'Send request'}</button><button type="button" className="shop-text" onClick={close}>Cancel</button></div>
    {error && <p className="shop-error" role="alert">{error}</p>}
    <p className="shop-fine">Demo: use made-up details. They are saved to the shared demo database.</p></form>;
}
