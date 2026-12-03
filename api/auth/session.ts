import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  isOwnerDashboardAuthenticated,
  isRequestAuthenticated,
  sendJson,
} from '../_lib/auth.js';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  sendJson(res, 200, {
    authenticated: isRequestAuthenticated(req),
    adminAuthenticated: isOwnerDashboardAuthenticated(req),
  });
}
