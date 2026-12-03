import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const SESSION_COOKIE_NAME = 'love_universe_session';
export const ADMIN_COOKIE_NAME = 'love_admin_session';
export const OWNER_COOKIE_NAME = 'love_owner_dashboard_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const ADMIN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_FAILED_ATTEMPTS = 5;
const failedLoginBuckets = new Map<string, number[]>();

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function checkLoginRateLimit(
  req: IncomingMessage,
  scope: string
): { allowed: boolean; retryAfterSeconds: number } {
  const key = `${scope}:${getClientIp(req)}`;
  const now = Date.now();
  const recent = (failedLoginBuckets.get(key) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  failedLoginBuckets.set(key, recent);
  if (recent.length >= MAX_FAILED_ATTEMPTS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLoginAttempt(
  req: IncomingMessage,
  scope: string
): void {
  const key = `${scope}:${getClientIp(req)}`;
  const now = Date.now();
  const recent = (failedLoginBuckets.get(key) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  recent.push(now);
  failedLoginBuckets.set(key, recent);
}

export function resetLoginRateLimit(
  req: IncomingMessage,
  scope: string
): void {
  failedLoginBuckets.delete(`${scope}:${getClientIp(req)}`);
}

interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
}

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
}

function getSecretConfig(): { password: string; tokenSecret: string } | null {
  const password = process.env.LOVE_SECRET_PASSWORD?.trim();
  const tokenSecret = process.env.AUTH_TOKEN_SECRET?.trim();
  if (!password || !tokenSecret) {
    return null;
  }
  return { password, tokenSecret };
}

const DATE_PASSWORD_PATTERN = /^\d{2}-\d{2}-\d{2}$/;

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifySecretPassword(candidate: string): {
  ok: boolean;
  configured: boolean;
} {
  const cfg = getSecretConfig();
  if (!cfg) {
    return { ok: false, configured: false };
  }
  const trimmedCandidate = candidate.trim();
  if (!DATE_PASSWORD_PATTERN.test(trimmedCandidate)) {
    return { ok: false, configured: true };
  }
  const expectedDigest = sha256Buffer(cfg.password.trim());
  const candidateDigest = sha256Buffer(trimmedCandidate);
  return {
    ok: crypto.timingSafeEqual(expectedDigest, candidateDigest),
    configured: true,
  };
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
}

export function createSessionToken(): string | null {
  const cfg = getSecretConfig();
  if (!cfg) return null;
  const now = Date.now();
  const payload: SessionPayload = {
    sub: 'princess',
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded, cfg.tokenSecret);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const cfg = getSecretConfig();
  if (!cfg) return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return false;

  const expectedSig = signPayload(encoded, cfg.tokenSecret);
  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');

  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number') return false;
    return parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function parseCookies(req: IncomingMessage): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const cookies: Record<string, string> = {};
  for (const part of header.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

export function isRequestAuthenticated(req: IncomingMessage): boolean {
  const cookies = parseCookies(req);
  return verifySessionToken(cookies[SESSION_COOKIE_NAME]);
}

export function verifyAdminKey(candidate: string): {
  ok: boolean;
  configured: boolean;
} {
  const expected = process.env.JEALOUS_ADMIN_KEY?.trim();
  const tokenSecret = process.env.AUTH_TOKEN_SECRET?.trim();
  if (!expected || !tokenSecret) {
    return { ok: false, configured: false };
  }
  const trimmed = candidate.trim();
  if (!trimmed) {
    return { ok: false, configured: true };
  }
  const expectedDigest = sha256Buffer(expected);
  const candidateDigest = sha256Buffer(trimmed);
  return {
    ok: crypto.timingSafeEqual(expectedDigest, candidateDigest),
    configured: true,
  };
}

export function createAdminToken(): string | null {
  const cfg = getSecretConfig();
  if (!cfg) return null;
  const now = Date.now();
  const payload: SessionPayload = {
    sub: 'owner_admin',
    iat: now,
    exp: now + ADMIN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded, cfg.tokenSecret);
  return `${encoded}.${signature}`;
}

export function isAdminAuthenticated(req: IncomingMessage): boolean {
  if (!isRequestAuthenticated(req)) return false;
  const cookies = parseCookies(req);
  const token = cookies[ADMIN_COOKIE_NAME];
  if (!token) return false;
  const cfg = getSecretConfig();
  if (!cfg) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return false;

  const expectedSig = signPayload(encoded, cfg.tokenSecret);
  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;
    return parsed?.sub === 'owner_admin' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function setAdminCookie(
  req: IncomingMessage,
  res: ServerResponse,
  token: string
): void {
  const maxAge = Math.floor(ADMIN_TTL_MS / 1000);
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function verifyOwnerDashboardPassword(candidate: string): {
  ok: boolean;
  configured: boolean;
} {
  const expected = process.env.OWNER_DASHBOARD_PASSWORD?.trim();
  const tokenSecret = process.env.AUTH_TOKEN_SECRET?.trim();
  if (!expected || !tokenSecret) {
    return { ok: false, configured: false };
  }
  const trimmed = candidate.trim();
  if (!trimmed) {
    return { ok: false, configured: true };
  }
  const expectedDigest = sha256Buffer(expected);
  const candidateDigest = sha256Buffer(trimmed);
  return {
    ok: crypto.timingSafeEqual(expectedDigest, candidateDigest),
    configured: true,
  };
}

export function createOwnerSessionToken(): string | null {
  const cfg = getSecretConfig();
  if (!cfg) return null;
  const now = Date.now();
  const payload: SessionPayload = {
    sub: 'boyfriend_owner_dashboard',
    iat: now,
    exp: now + ADMIN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded, cfg.tokenSecret);
  return `${encoded}.${signature}`;
}

export function isOwnerDashboardAuthenticated(req: IncomingMessage): boolean {
  const cookies = parseCookies(req);
  const token = cookies[OWNER_COOKIE_NAME];
  if (!token) return false;
  const cfg = getSecretConfig();
  if (!cfg) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return false;

  const expectedSig = signPayload(encoded, cfg.tokenSecret);
  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;
    return parsed?.sub === 'boyfriend_owner_dashboard' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function setOwnerSessionCookie(
  req: IncomingMessage,
  res: ServerResponse,
  token: string
): void {
  const maxAge = Math.floor(ADMIN_TTL_MS / 1000);
  const parts = [
    `${OWNER_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearOwnerSessionCookie(
  req: IncomingMessage,
  res: ServerResponse
): void {
  const parts = [
    `${OWNER_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearAdminCookie(
  req: IncomingMessage,
  res: ServerResponse
): void {
  const parts = [
    `${ADMIN_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function isHttpsRequest(req: IncomingMessage): boolean {
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string') {
    return forwardedProto.split(',')[0].trim() === 'https';
  }
  return Boolean((req.socket as { encrypted?: boolean } | undefined)?.encrypted);
}

export function setSessionCookie(
  req: IncomingMessage,
  res: ServerResponse,
  token: string
): void {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(
  req: IncomingMessage,
  res: ServerResponse
): void {
  const secure = isHttpsRequest(req) ? '; Secure' : '';
  res.setHeader('Set-Cookie', [
    `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`,
    `${ADMIN_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`,
  ]);
}

export function sendJson(
  res: ServerResponse,
  statusCode: number,
  payload: unknown
): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody<T = Record<string, unknown>>(
  req: ApiRequest
): Promise<T | null> {
  if (req.body && typeof req.body === 'object') {
    return req.body as T;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as T;
    } catch {
      return null;
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk: Buffer | string) => {
      raw += chunk.toString();
      if (raw.length > 256 * 1024) {
        resolve(null);
      }
    });
    req.on('end', () => {
      if (!raw) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(raw) as T);
      } catch {
        resolve(null);
      }
    });
    req.on('error', () => resolve(null));
  });
}
