import type { ServerResponse } from 'node:http';
import {
  checkLoginRateLimit,
  createOwnerSessionToken,
  createSessionToken,
  readJsonBody,
  recordFailedLoginAttempt,
  resetLoginRateLimit,
  sendJson,
  setOwnerSessionCookie,
  setSessionCookie,
  verifyOwnerDashboardPassword,
  verifySecretPassword,
  type ApiRequest,
} from '../_lib/auth.js';

export default async function handler(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const rate = checkLoginRateLimit(req, 'unified_login');
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    sendJson(res, 429, {
      ok: false,
      message: `Too many tries, Princess! Wait ${rate.retryAfterSeconds}s and try again.`,
    });
    return;
  }

  const body = await readJsonBody<{ password?: unknown }>(req);
  const candidate = typeof body?.password === 'string' ? body.password : '';

  if (!candidate.trim()) {
    recordFailedLoginAttempt(req, 'unified_login');
    sendJson(res, 400, {
      ok: false,
      message: "Oops! That's not our special date. Try again, Princess!",
    });
    return;
  }

  const gfCheck = verifySecretPassword(candidate);
  const adminCheck = verifyOwnerDashboardPassword(candidate);

  if (!gfCheck.configured && !adminCheck.configured) {
    sendJson(res, 500, {
      ok: false,
      message:
        'Server authentication environment variables are not configured yet.',
    });
    return;
  }

  // Admin password (10-11-06) -> opens Hidden Boyfriend Admin Dashboard
  if (adminCheck.configured && adminCheck.ok) {
    resetLoginRateLimit(req, 'unified_login');
    const adminToken = createOwnerSessionToken();
    if (!adminToken) {
      sendJson(res, 500, {
        ok: false,
        message: 'Failed to initialize admin session.',
      });
      return;
    }
    setOwnerSessionCookie(req, res, adminToken);
    sendJson(res, 200, { ok: true, authenticated: true, role: 'admin' });
    return;
  }

  // Girlfriend password (28-08-26) -> opens My Love Universe
  if (gfCheck.configured && gfCheck.ok) {
    resetLoginRateLimit(req, 'unified_login');
    const gfToken = createSessionToken();
    if (!gfToken) {
      sendJson(res, 500, {
        ok: false,
        message: 'Failed to initialize romantic session.',
      });
      return;
    }
    setSessionCookie(req, res, gfToken);
    sendJson(res, 200, { ok: true, authenticated: true, role: 'girlfriend' });
    return;
  }

  recordFailedLoginAttempt(req, 'unified_login');
  await new Promise((resolve) => setTimeout(resolve, 250));
  sendJson(res, 401, {
    ok: false,
    message: "Oops! That's not our special date. Try again, Princess!",
  });
}
