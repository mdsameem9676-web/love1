import type { ServerResponse } from 'node:http';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import {
  isRequestAuthenticated,
  readJsonBody,
  sendJson,
  type ApiRequest,
} from '../_lib/auth.js';
import {
  ALLOWED_CONTENT_TYPES,
  getCloudConfigStatus,
  MAX_VIDEO_BYTES,
} from '../_lib/memoryStore.js';

export default async function handler(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const cloudStatus = getCloudConfigStatus();
  if (!cloudStatus.blobConfigured) {
    sendJson(res, 503, {
      ok: false,
      error:
        'Vercel Blob is not configured yet. Add BLOB_READ_WRITE_TOKEN to your environment variables.',
    });
    return;
  }

  const body = await readJsonBody<HandleUploadBody>(req);
  if (!body || typeof body !== 'object' || !('type' in body)) {
    sendJson(res, 400, { ok: false, error: 'Invalid upload handshake payload' });
    return;
  }

  // Require authenticated user session before minting a Vercel Blob client token
  if (body.type === 'blob.generate-client-token' && !isRequestAuthenticated(req)) {
    sendJson(res, 401, {
      ok: false,
      error: 'Unauthorized: please unlock the Love Universe first.',
    });
    return;
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request: req,
      token: process.env.BLOB_READ_WRITE_TOKEN,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        if (!isRequestAuthenticated(req)) {
          throw new Error('Unauthorized upload attempt');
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
        if (requestedSize > MAX_VIDEO_BYTES) {
          throw new Error('File exceeds the 50 MB upload limit.');
        }

        return {
          allowedContentTypes: ALLOWED_CONTENT_TYPES,
          maximumSizeInBytes: MAX_VIDEO_BYTES,
          addRandomSuffix: true,
        };
      },
    });

    sendJson(res, 200, jsonResponse);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Cloud upload authorization failed';
    sendJson(res, 400, { ok: false, error: message });
  }
}
