import type { ServerResponse } from 'node:http';
import {
  isOwnerDashboardAuthenticated,
  isRequestAuthenticated,
  readJsonBody,
  sendJson,
  type ApiRequest,
} from '../_lib/auth.js';
import {
  completeConsentedGameSession,
  createConsentedGameSession,
  getRuntimeGameData,
  saveConsentedGameResponse,
} from '../_lib/adminGameStore.js';

type SubmitBody =
  | {
      action: 'start';
      consentGiven: boolean;
      startingJealousy?: number;
    }
  | {
      action: 'answer';
      consentGiven: boolean;
      sessionId: string;
      boyId?: string;
      questionId?: string;
      boyName: string;
      boyImageUrl: string;
      questionText: string;
      availableOptions: { label: string; text: string }[];
      selectedLabel: string;
      selectedText: string;
      reactionDisplayed: string;
      jealousyLevel: number;
    }
  | {
      action: 'complete';
      consentGiven: boolean;
      sessionId: string;
      finalJealousyLevel: number;
      finalSecretOptionLabel: string;
      finalSecretOptionText: string;
      finalSecretReaction: string;
    };

export default async function handler(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (
    !isRequestAuthenticated(req) &&
    !isOwnerDashboardAuthenticated(req)
  ) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    return;
  }

  const path = (req.url ?? '').split('?')[0].replace(/\/+$/, '');
  const segment = path.split('/').pop() ?? '';

  try {
    if (segment === 'state') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { ok: false, error: 'Method not allowed' });
        return;
      }
      const data = await getRuntimeGameData();
      sendJson(res, 200, { ok: true, ...data });
      return;
    }

    if (segment === 'submit') {
      if (req.method !== 'POST') {
        sendJson(res, 405, { ok: false, error: 'Method not allowed' });
        return;
      }

      const body = await readJsonBody<SubmitBody>(req);
      if (!body || !body.consentGiven) {
        sendJson(res, 200, { ok: true, saved: false });
        return;
      }

      if (body.action === 'start') {
        const sessionId = await createConsentedGameSession(
          body.startingJealousy ?? 15
        );
        sendJson(res, 200, { ok: true, saved: Boolean(sessionId), sessionId });
        return;
      }

      if (body.action === 'answer') {
        if (!body.sessionId) {
          sendJson(res, 400, { ok: false, error: 'Missing sessionId' });
          return;
        }
        await saveConsentedGameResponse(body);
        sendJson(res, 200, { ok: true, saved: true });
        return;
      }

      if (body.action === 'complete') {
        if (!body.sessionId) {
          sendJson(res, 400, { ok: false, error: 'Missing sessionId' });
          return;
        }
        await completeConsentedGameSession(body);
        sendJson(res, 200, { ok: true, saved: true });
        return;
      }

      sendJson(res, 400, { ok: false, error: 'Unknown submission action' });
      return;
    }

    sendJson(res, 404, { ok: false, error: 'Unknown game endpoint' });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Game API error',
    });
  }
}
