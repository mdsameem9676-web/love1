import type { ServerResponse } from 'node:http';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import {
  checkLoginRateLimit,
  clearOwnerSessionCookie,
  createOwnerSessionToken,
  createSessionToken,
  isOwnerDashboardAuthenticated,
  readJsonBody,
  recordFailedLoginAttempt,
  resetLoginRateLimit,
  sendJson,
  setOwnerSessionCookie,
  setSessionCookie,
  verifyOwnerDashboardPassword,
  type ApiRequest,
} from '../_lib/auth.js';
import {
  ALLOWED_BOY_IMAGE_TYPES,
  deleteGameBoy,
  deleteGameQuestion,
  deleteGameSession,
  getAdminOverviewStats,
  getGameSettings,
  listGameBoys,
  listGameQuestions,
  listGameSessionsWithResponses,
  MAX_BOY_IMAGE_BYTES,
  reorderGameBoys,
  reorderGameQuestions,
  saveGameBoy,
  saveGameQuestion,
  saveGameSettings,
} from '../_lib/adminGameStore.js';
import {
  getCloudConfigStatus,
  getPublicBlobToken,
} from '../_lib/memoryStore.js';
import type {
  GameBoyItem,
  GameOptionItem,
  GameSettingsData,
} from '../../src/types/universe.js';

const RATE_SCOPE = 'owner_dashboard';

function getQueryParam(url: string | undefined, key: string): string | null {
  if (!url) return null;
  const idx = url.indexOf('?');
  if (idx === -1) return null;
  return new URLSearchParams(url.slice(idx + 1)).get(key);
}

async function handleAuth(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      authenticated: isOwnerDashboardAuthenticated(req),
    });
    return;
  }
  if (req.method === 'DELETE') {
    clearOwnerSessionCookie(req, res);
    sendJson(res, 200, { ok: true, authenticated: false });
    return;
  }
  if (req.method === 'POST') {
    const rate = checkLoginRateLimit(req, RATE_SCOPE);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      sendJson(res, 429, {
        ok: false,
        message: `Too many wrong attempts! Try again in ${rate.retryAfterSeconds}s, Boss.`,
      });
      return;
    }

    const body = await readJsonBody<{ password?: unknown }>(req);
    const candidate = typeof body?.password === 'string' ? body.password : '';
    if (!candidate.trim()) {
      recordFailedLoginAttempt(req, RATE_SCOPE);
      sendJson(res, 400, {
        ok: false,
        message: 'Wrong password! This little secret is only for the boyfriend. 😂',
      });
      return;
    }

    const verification = verifyOwnerDashboardPassword(candidate);
    if (!verification.configured) {
      sendJson(res, 500, {
        ok: false,
        message:
          'Admin dashboard password (OWNER_DASHBOARD_PASSWORD) is not configured on the server.',
      });
      return;
    }
    if (!verification.ok) {
      recordFailedLoginAttempt(req, RATE_SCOPE);
      await new Promise((r) => setTimeout(r, 300));
      sendJson(res, 401, {
        ok: false,
        message: 'Wrong password! This little secret is only for the boyfriend. 😂',
      });
      return;
    }

    resetLoginRateLimit(req, RATE_SCOPE);
    const token = createOwnerSessionToken();
    if (!token) {
      sendJson(res, 500, {
        ok: false,
        message: 'Failed to create owner dashboard session.',
      });
      return;
    }
    setOwnerSessionCookie(req, res, token);
    sendJson(res, 200, { ok: true, authenticated: true });
    return;
  }
  sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}

async function handleOverview(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }
  const result = await getAdminOverviewStats();
  sendJson(res, 200, { ok: true, ...result });
}

async function handleBoys(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'GET') {
    const result = await listGameBoys();
    sendJson(res, 200, { ok: true, ...result });
    return;
  }

  const cloudStatus = getCloudConfigStatus();
  if (!cloudStatus.fullyConfigured) {
    sendJson(res, 503, {
      ok: false,
      configured: false,
      missing: cloudStatus.missing,
      error: `Cloud storage not fully configured. Missing: ${cloudStatus.missing.join(', ')}`,
    });
    return;
  }

  if (req.method === 'POST' || req.method === 'PATCH') {
    const body = await readJsonBody<{ boy?: Partial<GameBoyItem> }>(req);
    const boy = body?.boy;
    if (!boy?.name?.trim() || !boy?.imageUrl?.trim()) {
      sendJson(res, 400, {
        ok: false,
        error: 'Boy name and uploaded picture URL are required.',
      });
      return;
    }
    const saved = await saveGameBoy({
      ...boy,
      name: boy.name,
      imageUrl: boy.imageUrl,
    });
    sendJson(res, 200, { ok: true, boy: saved });
    return;
  }

  if (req.method === 'PUT') {
    const body = await readJsonBody<{ orderedIds?: string[] }>(req);
    if (!Array.isArray(body?.orderedIds) || body.orderedIds.length === 0) {
      sendJson(res, 400, { ok: false, error: 'Missing orderedIds array' });
      return;
    }
    await reorderGameBoys(body.orderedIds);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === 'DELETE') {
    const id = getQueryParam(req.url, 'id');
    if (!id) {
      sendJson(res, 400, { ok: false, error: 'Missing boy id' });
      return;
    }
    await deleteGameBoy(id);
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}

async function handleQuestions(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method === 'GET') {
    const result = await listGameQuestions();
    sendJson(res, 200, { ok: true, ...result });
    return;
  }

  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    sendJson(res, 503, {
      ok: false,
      configured: false,
      missing: status.missing,
      error: `Supabase is not configured. Missing: ${status.missing.join(', ')}`,
    });
    return;
  }

  if (req.method === 'POST' || req.method === 'PATCH') {
    const body = await readJsonBody<{
      question?: {
        id?: string;
        boyId: string;
        sortOrder: number;
        questionText: string;
        isEnabled: boolean;
        isRequired: boolean;
        options: Omit<GameOptionItem, 'id'>[];
      };
    }>(req);

    const q = body?.question;
    if (
      !q ||
      !q.questionText?.trim() ||
      !Array.isArray(q.options) ||
      q.options.length < 2 ||
      q.options.length > 4 ||
      q.options.some((o) => !o.optionText?.trim() || !o.reactionText?.trim())
    ) {
      sendJson(res, 400, {
        ok: false,
        error: 'Please provide question text and answer options with reactions.',
      });
      return;
    }
    const saved = await saveGameQuestion(q);
    sendJson(res, 200, { ok: true, question: saved });
    return;
  }

  if (req.method === 'PUT') {
    const body = await readJsonBody<{ orderedIds?: string[] }>(req);
    if (!Array.isArray(body?.orderedIds) || body.orderedIds.length === 0) {
      sendJson(res, 400, { ok: false, error: 'Missing orderedIds array' });
      return;
    }
    await reorderGameQuestions(body.orderedIds);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === 'DELETE') {
    const id = getQueryParam(req.url, 'id');
    if (!id) {
      sendJson(res, 400, { ok: false, error: 'Missing question id' });
      return;
    }
    await deleteGameQuestion(id);
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}

async function handleSettings(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method === 'GET') {
    const result = await getGameSettings();
    sendJson(res, 200, { ok: true, ...result });
    return;
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    const status = getCloudConfigStatus();
    if (!status.supabaseConfigured) {
      sendJson(res, 503, {
        ok: false,
        error: `Supabase is not configured. Missing: ${status.missing.join(', ')}`,
      });
      return;
    }
    const body = await readJsonBody<{ settings?: GameSettingsData }>(req);
    if (!body?.settings || !body.settings.introHeading?.trim()) {
      sendJson(res, 400, { ok: false, error: 'Invalid settings payload' });
      return;
    }
    const saved = await saveGameSettings(body.settings);
    sendJson(res, 200, { ok: true, settings: saved });
    return;
  }

  sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}

async function handleResponses(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method === 'GET') {
    const result = await listGameSessionsWithResponses();
    sendJson(res, 200, { ok: true, ...result });
    return;
  }

  if (req.method === 'DELETE') {
    const status = getCloudConfigStatus();
    if (!status.supabaseConfigured) {
      sendJson(res, 503, { ok: false, error: 'Supabase is not configured.' });
      return;
    }
    const sessionId = getQueryParam(req.url, 'sessionId');
    if (!sessionId) {
      sendJson(res, 400, { ok: false, error: 'Missing sessionId' });
      return;
    }
    await deleteGameSession(sessionId);
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}

async function handleAdminUpload(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const publicBlobToken = getPublicBlobToken();
  if (!publicBlobToken) {
    sendJson(res, 503, {
      ok: false,
      error:
        'Public Vercel Blob storage is not configured yet. Add PUBLIC_BLOB_READ_WRITE_TOKEN to your environment variables.',
    });
    return;
  }

  const body = await readJsonBody<HandleUploadBody>(req);
  if (!body || typeof body !== 'object' || !('type' in body)) {
    sendJson(res, 400, { ok: false, error: 'Invalid upload payload' });
    return;
  }

  if (
    body.type === 'blob.generate-client-token' &&
    !isOwnerDashboardAuthenticated(req)
  ) {
    sendJson(res, 401, {
      ok: false,
      error: 'Admin dashboard authentication required to upload pictures.',
    });
    return;
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request: req,
      token: publicBlobToken,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        if (!isOwnerDashboardAuthenticated(req)) {
          throw new Error('Unauthorized admin upload attempt');
        }
        let requestedSize = 0;
        if (clientPayload) {
          try {
            const parsed = JSON.parse(clientPayload) as { sizeBytes?: number };
            requestedSize = Number(parsed.sizeBytes ?? 0);
          } catch {
            requestedSize = 0;
          }
        }
        if (requestedSize > MAX_BOY_IMAGE_BYTES) {
          throw new Error('Photograph exceeds the 10 MB upload limit.');
        }
        return {
          allowedContentTypes: ALLOWED_BOY_IMAGE_TYPES,
          maximumSizeInBytes: MAX_BOY_IMAGE_BYTES,
          addRandomSuffix: true,
        };
      },
    });

    sendJson(res, 200, jsonResponse);
  } catch (err) {
    sendJson(res, 400, {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Admin picture upload authorization failed',
    });
  }
}

export default async function handler(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  const path = (req.url ?? '').split('?')[0].replace(/\/+$/, '');
  const segment = path.split('/').pop() ?? '';

  try {
    if (segment === 'auth') {
      await handleAuth(req, res);
      return;
    }

    if (segment === 'upload') {
      await handleAdminUpload(req, res);
      return;
    }

    if (!isOwnerDashboardAuthenticated(req)) {
      sendJson(res, 401, { ok: false, error: 'Admin authentication required.' });
      return;
    }

    switch (segment) {
      case 'overview':
        await handleOverview(req, res);
        return;
      case 'boys':
        await handleBoys(req, res);
        return;
      case 'questions':
        await handleQuestions(req, res);
        return;
      case 'settings':
        await handleSettings(req, res);
        return;
      case 'responses':
        await handleResponses(req, res);
        return;
      case 'preview': {
        if (req.method !== 'POST') {
          sendJson(res, 405, { ok: false, error: 'Method not allowed' });
          return;
        }
        const gfToken = createSessionToken();
        if (!gfToken) {
          sendJson(res, 500, { ok: false, error: 'Failed to create preview session' });
          return;
        }
        setSessionCookie(req, res, gfToken);
        sendJson(res, 200, { ok: true });
        return;
      }
      default:
        sendJson(res, 404, { ok: false, error: 'Unknown admin endpoint' });
    }
  } catch (err) {
    console.error('[api/admin] error:', err);
    const rawMsg = err instanceof Error ? err.message : 'Admin API error';
    const friendly = rawMsg.includes('Could not find the table')
      ? 'Supabase database tables are not created yet. Please run supabase/admin_dashboard_migration.sql in your Supabase SQL Editor.'
      : rawMsg;
    sendJson(res, 500, {
      ok: false,
      error: friendly,
    });
  }
}
