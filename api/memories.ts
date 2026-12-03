import type { ServerResponse } from 'node:http';
import {
  isRequestAuthenticated,
  readJsonBody,
  sendJson,
  type ApiRequest,
} from './_lib/auth.js';
import {
  deletePersistedMemory,
  getCloudConfigStatus,
  listPersistedMemories,
  upsertPersistedMemory,
} from './_lib/memoryStore.js';
import type { MemoryItem } from '../src/types/universe.js';

function getQueryId(url: string | undefined): string | null {
  if (!url) return null;
  const idx = url.indexOf('?');
  if (idx === -1) return null;
  const params = new URLSearchParams(url.slice(idx + 1));
  return params.get('id');
}

export default async function handler(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (!isRequestAuthenticated(req)) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    return;
  }

  try {
    if (req.method === 'GET') {
      const result = await listPersistedMemories();
      sendJson(res, 200, { ok: true, ...result });
      return;
    }

    const cloudStatus = getCloudConfigStatus();
    if (!cloudStatus.fullyConfigured) {
      sendJson(res, 503, {
        ok: false,
        configured: false,
        missing: cloudStatus.missing,
        error: `Cloud storage is not fully configured yet. Missing environment variables: ${cloudStatus.missing.join(', ')}`,
      });
      return;
    }

    if (req.method === 'POST' || req.method === 'PATCH') {
      const body = await readJsonBody<{ memory?: MemoryItem }>(req);
      const memory = body?.memory;
      if (
        !memory ||
        !memory.id ||
        !memory.title?.trim() ||
        !memory.mediaUrl?.trim()
      ) {
        sendJson(res, 400, { ok: false, error: 'Invalid memory payload' });
        return;
      }

      const saved = await upsertPersistedMemory(memory);
      sendJson(res, 200, { ok: true, configured: true, memory: saved });
      return;
    }

    if (req.method === 'DELETE') {
      const id = getQueryId(req.url);
      if (!id) {
        sendJson(res, 400, { ok: false, error: 'Missing memory id' });
        return;
      }
      await deletePersistedMemory(id);
      sendJson(res, 200, { ok: true, configured: true });
      return;
    }

    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error('[api/memories] error:', err);
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Memory storage error',
    });
  }
}
