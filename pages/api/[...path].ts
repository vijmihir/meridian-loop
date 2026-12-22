import type { NextApiRequest, NextApiResponse } from 'next';
import { app } from '../../server/index.js';

export const config = { api: { bodyParser: false, externalResolver: true, responseLimit: false } };
export default function marketplace(req: NextApiRequest, res: NextApiResponse) {
  return app(req, res);
}
