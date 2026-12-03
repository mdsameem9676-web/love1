import type { IncomingMessage, ServerResponse } from 'node:http';
import { LOVE_UNIVERSE_CONFIG } from '../config/loveUniverse.js';
import { isRequestAuthenticated, sendJson } from './_lib/auth.js';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  if (!isRequestAuthenticated(req)) {
    sendJson(res, 401, {
      ok: false,
      error: 'Unauthorized: unlock the Love Universe first.',
    });
    return;
  }

  sendJson(res, 200, {
    ok: true,
    config: LOVE_UNIVERSE_CONFIG,
  });
}
