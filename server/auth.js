// Demo sign-in selects an existing account. The browser holds an opaque token
// and the server resolves its hash, expiry and role from the same store as the portal data.
import crypto from 'node:crypto';
import * as store from './store.js';
export { TEAM } from './database/state.js';

const COOKIE = 'ml_session';
const MAX_AGE = 14 * 24 * 3600;
const digest = token => crypto.createHash('sha256').update(token).digest('hex');
const secureCookie = () => process.env.NODE_ENV === 'production' || process.env.VERCEL ? '; Secure' : '';

function sessionId(req) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [name, token] = part.trim().split('=');
    if (name === COOKIE && /^[A-Za-z0-9_-]{43}$/.test(token || '')) return digest(token);
  }
  return null;
}
export function identity(id) {
  const account = store.getAccount(id);
  if (!account) return null;
  const base = { id, role: account.role, ...(account.locale && { locale: account.locale }) };
  if (account.role === 'team') return { ...base, name: account.name };
  const company = store.getCompany(account.companyId);
  return company ? { ...base, name: company.name } : null;
}
export function who(req) {
  const session = store.getSession(sessionId(req));
  return session?.expiresAt > Date.now() ? identity(session.accountId) : null;
}
export function signIn(req, res, id) {
  const previous = sessionId(req);
  if (previous) store.removeSession(previous);
  const token = crypto.randomBytes(32).toString('base64url');
  store.addSession({ id: digest(token), accountId: id, expiresAt: Date.now() + MAX_AGE * 1000 });
  res.setHeader('Set-Cookie', COOKIE + '=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + MAX_AGE + secureCookie());
}
export function signOut(req, res) {
  const id = sessionId(req);
  if (id) store.removeSession(id);
  res.setHeader('Set-Cookie', COOKIE + '=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' + secureCookie());
}
export const need = (...roles) => (req, res, next) => {
  const user = who(req);
  if (!user) return res.status(401).json({ error: 'Sign in to do that.', signIn: true });
  if (roles.length && !roles.includes(user.role))
    return res.status(403).json({ error: 'Your account cannot perform this action.' });
  req.user = user;
  next();
};
