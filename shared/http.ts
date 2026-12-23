export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
  const response = await fetch('/api' + path, { ...init, headers, cache: 'no-store' });
  const body = await response.json().catch(() => null);
  // Validation errors carry { fields: { name: message } }; those messages say exactly what to fix.
  const fields = body?.fields && typeof body.fields === 'object' && !Array.isArray(body.fields)
    ? Object.values(body.fields).filter((m): m is string => typeof m === 'string') : [];
  if (!response.ok) throw new Error(fields.length ? fields.join(' ') : body?.error || 'The request could not be completed.');
  return body as T;
}
export const write = <T,>(path: string, body: unknown, method = 'POST') => api<T>(path, { method, body: JSON.stringify(body) });
export const message = (err: unknown) => err instanceof Error ? err.message : 'Please try again.';
