import { upload } from '@vercel/blob/client';
import type {
  AdminOverviewStats,
  GameBoyItem,
  GameOptionItem,
  GameQuestionItem,
  GameSessionWithResponses,
  GameSettingsData,
} from '../types/universe';
import {
  inferBoyPhotoMime,
  optimizeBoyPhotograph,
} from './jealousyService';

export async function checkAdminSession(): Promise<boolean> {
  const resp = await fetch('/api/admin/auth', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  if (!resp.ok) return false;
  const data = (await resp.json()) as { authenticated?: boolean };
  return Boolean(data.authenticated);
}

export async function loginAdminDashboard(password: string): Promise<{
  ok: boolean;
  message?: string;
}> {
  const resp = await fetch('/api/admin/auth', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return (await resp.json()) as { ok: boolean; message?: string };
}

export async function logoutAdminDashboard(): Promise<void> {
  await fetch('/api/admin/auth', {
    method: 'DELETE',
    credentials: 'include',
  });
}

export async function enableAdminPreviewSession(): Promise<void> {
  await fetch('/api/admin/preview', {
    method: 'POST',
    credentials: 'include',
  });
}

export async function fetchAdminOverview(): Promise<{
  configured: boolean;
  missing: string[];
  stats: AdminOverviewStats;
}> {
  const resp = await fetch('/api/admin/overview', {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load dashboard statistics');
  }
  return {
    configured: Boolean(data.configured),
    missing: Array.isArray(data.missing) ? data.missing : [],
    stats: data.stats as AdminOverviewStats,
  };
}

export async function fetchAdminBoys(): Promise<{
  configured: boolean;
  missing: string[];
  items: GameBoyItem[];
}> {
  const resp = await fetch('/api/admin/boys', {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load boy pictures');
  }
  return {
    configured: Boolean(data.configured),
    missing: Array.isArray(data.missing) ? data.missing : [],
    items: (data.items as GameBoyItem[]) ?? [],
  };
}

export async function uploadAdminBoyPhoto(
  rawFile: File,
  onProgress?: (pct: number) => void
): Promise<{ imageUrl: string; blobPathname: string }> {
  const file = await optimizeBoyPhotograph(rawFile);
  const mime = inferBoyPhotoMime(file) || 'image/jpeg';
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const pathname = `love-game-boys/${Date.now()}-${safeName}`;

  onProgress?.(5);
  try {
    const blob = await upload(pathname, file, {
      access: 'public',
      handleUploadUrl: '/api/admin/upload',
      contentType: mime,
      clientPayload: JSON.stringify({ sizeBytes: file.size, mimeType: mime }),
      onUploadProgress: (evt) => {
        onProgress?.(Math.max(5, Math.min(98, Math.round(evt.percentage))));
      },
    });
    onProgress?.(100);
    return { imageUrl: blob.url, blobPathname: blob.pathname };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.toLowerCase().includes('client token')) {
      throw new Error(
        'Vercel Blob is not configured yet. Connect a Vercel Blob store and set BLOB_READ_WRITE_TOKEN in .env.local (locally) or Vercel Environment Variables (deployed).'
      );
    }
    throw err;
  }
}

export async function saveAdminBoy(
  boy: Partial<GameBoyItem> & { name: string; imageUrl: string }
): Promise<GameBoyItem> {
  const resp = await fetch('/api/admin/boys', {
    method: boy.id ? 'PATCH' : 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ boy }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to save boy picture');
  }
  return data.boy as GameBoyItem;
}

export async function reorderAdminBoys(orderedIds: string[]): Promise<void> {
  const resp = await fetch('/api/admin/boys', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderedIds }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to reorder pictures');
  }
}

export async function deleteAdminBoy(id: string): Promise<void> {
  const resp = await fetch(`/api/admin/boys?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to delete boy picture');
  }
}

export async function fetchAdminQuestions(): Promise<{
  configured: boolean;
  missing: string[];
  items: GameQuestionItem[];
}> {
  const resp = await fetch('/api/admin/questions', {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load questions');
  }
  return {
    configured: Boolean(data.configured),
    missing: Array.isArray(data.missing) ? data.missing : [],
    items: (data.items as GameQuestionItem[]) ?? [],
  };
}

export async function saveAdminQuestion(question: {
  id?: string;
  boyId: string;
  sortOrder: number;
  questionText: string;
  isEnabled: boolean;
  isRequired: boolean;
  options: Omit<GameOptionItem, 'id'>[];
}): Promise<GameQuestionItem> {
  const resp = await fetch('/api/admin/questions', {
    method: question.id ? 'PATCH' : 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to save question');
  }
  return data.question as GameQuestionItem;
}

export async function reorderAdminQuestions(
  orderedIds: string[]
): Promise<void> {
  const resp = await fetch('/api/admin/questions', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderedIds }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to reorder questions');
  }
}

export async function deleteAdminQuestion(id: string): Promise<void> {
  const resp = await fetch(
    `/api/admin/questions?id=${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      credentials: 'include',
    }
  );
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to delete question');
  }
}

export async function fetchAdminSettings(): Promise<{
  configured: boolean;
  settings: GameSettingsData;
}> {
  const resp = await fetch('/api/admin/settings', {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load game settings');
  }
  return {
    configured: Boolean(data.configured),
    settings: data.settings as GameSettingsData,
  };
}

export async function saveAdminSettings(
  settings: GameSettingsData
): Promise<GameSettingsData> {
  const resp = await fetch('/api/admin/settings', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ settings }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to save game settings');
  }
  return data.settings as GameSettingsData;
}

export async function fetchAdminResponses(): Promise<{
  configured: boolean;
  sessions: GameSessionWithResponses[];
}> {
  const resp = await fetch('/api/admin/responses', {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load her responses');
  }
  return {
    configured: Boolean(data.configured),
    sessions: (data.sessions as GameSessionWithResponses[]) ?? [],
  };
}

export async function deleteAdminResponseSession(
  sessionId: string
): Promise<void> {
  const resp = await fetch(
    `/api/admin/responses?sessionId=${encodeURIComponent(sessionId)}`,
    {
      method: 'DELETE',
      credentials: 'include',
    }
  );
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to delete session');
  }
}
