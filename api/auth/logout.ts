import type { IncomingMessage, ServerResponse } from 'node:http';
import { clearSessionCookie, sendJson } from '../_lib/auth.js';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  clearSessionCookie(req, res);
  sendJson(res, 200, { ok: true, authenticated: false });
}
