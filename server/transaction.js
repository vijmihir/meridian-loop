import { snapshot, transaction } from './store.js';

// A command's status, JSON body and cookie are delivered only after the data commit succeeds.
// This lets legacy Express handlers keep their response contract and group their store calls.
export async function withStore(req, res, next) {
  const reads = ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ||
    ['/search', '/chat', '/matching/extract', '/matching/results'].includes(req.path);
  if (reads) return snapshot(next).catch(next);
  const send = res.json;
  let body;
  let abort;
  const rejected = new Error('Command rejected by route');
  try {
    await transaction(() => new Promise((resolve, reject) => {
      abort = () => reject(new Error('Client disconnected before command completed'));
      res.once('close', abort);
      res.json = function (payload) {
        body = payload;
        if (res.statusCode >= 400) reject(rejected);
        else resolve();
        return res;
      };
      next();
    }));
  } catch (error) {
    if (error !== rejected) {
      res.json = send;
      res.removeHeader('Set-Cookie');
      if (!res.destroyed) next(error);
      return;
    }
  } finally {
    if (abort) res.off('close', abort);
    res.json = send;
  }
  if (!res.destroyed) res.json(body);
}
