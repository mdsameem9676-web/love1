import { upload } from '@vercel/blob/client';
import type { MemoryItem, MemoryMediaType } from '../types/universe';

export const ACCEPTED_PHOTO_EXT = '.jpg,.jpeg,.png,.webp';
export const ACCEPTED_VIDEO_EXT = '.mp4,.webm,.mov';

const PHOTO_MIME_SET = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const VIDEO_MIME_SET = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export function inferMimeType(file: File): string {
  if (file.type) {
    return file.type === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase();
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.webm')) return 'video/webm';
  if (lower.endsWith('.mov')) return 'video/quicktime';
  return '';
}

export function validateSelectedMedia(
  file: File,
  expectedKind: MemoryMediaType
):
  | { ok: true; mediaType: MemoryMediaType; mimeType: string }
  | { ok: false; error: string } {
  const mime = inferMimeType(file);
  if (expectedKind === 'image') {
    if (!PHOTO_MIME_SET.has(mime)) {
      return {
        ok: false,
        error: 'Please select a valid photo format: JPG, JPEG, PNG, or WEBP.',
      };
    }
    if (file.size > MAX_PHOTO_BYTES) {
      return {
        ok: false,
        error: 'This photo exceeds the 10 MB limit. Please choose a smaller image.',
      };
    }
    return { ok: true, mediaType: 'image', mimeType: mime };
  }

  if (!VIDEO_MIME_SET.has(mime)) {
    return {
      ok: false,
      error: 'Please select a valid video format: MP4, WEBM, or MOV.',
    };
  }
  if (file.size > MAX_VIDEO_BYTES) {
    return {
      ok: false,
      error: 'This video exceeds the 50 MB limit. Please choose a smaller video.',
    };
  }
  return { ok: true, mediaType: 'video', mimeType: mime };
}

export interface MemoriesFetchResult {
  configured: boolean;
  missing: string[];
  items: MemoryItem[];
}

export async function fetchMemoriesFromCloud(): Promise<MemoriesFetchResult> {
  const resp = await fetch('/api/memories', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  const data = (await resp.json()) as {
    ok: boolean;
    configured?: boolean;
    missing?: string[];
    items?: MemoryItem[];
    error?: string;
  };
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load memories from cloud database.');
  }
  return {
    configured: Boolean(data.configured),
    missing: Array.isArray(data.missing) ? data.missing : [],
    items: Array.isArray(data.items) ? data.items : [],
  };
}

export async function uploadMediaToVercelBlob(
  file: File,
  expectedKind: MemoryMediaType,
  onProgress?: (percent: number) => void
): Promise<{
  mediaUrl: string;
  blobPathname: string;
  mediaType: MemoryMediaType;
}> {
  const check = validateSelectedMedia(file, expectedKind);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const safeFilename = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const pathname = `memories/${Date.now()}-${safeFilename}`;

  onProgress?.(5);

  try {
    const blob = await upload(pathname, file, {
      access: 'public',
      handleUploadUrl: '/api/memories/upload',
      contentType: check.mimeType,
      multipart: file.size > 4 * 1024 * 1024,
      clientPayload: JSON.stringify({
        sizeBytes: file.size,
        mimeType: check.mimeType,
      }),
      onUploadProgress: (evt) => {
        const pct = Math.max(5, Math.min(98, Math.round(evt.percentage)));
        onProgress?.(pct);
      },
    });

    onProgress?.(100);

    return {
      mediaUrl: blob.url,
      blobPathname: blob.pathname,
      mediaType: check.mediaType,
    };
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

export async function persistMemoryInSupabase(
  memory: MemoryItem,
  isEdit: boolean
): Promise<MemoryItem> {
  const resp = await fetch('/api/memories', {
    method: isEdit ? 'PATCH' : 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ memory }),
  });
  const data = (await resp.json()) as {
    ok: boolean;
    memory?: MemoryItem;
    error?: string;
  };
  if (!resp.ok || !data.ok || !data.memory) {
    throw new Error(data.error || 'Failed to save memory to Supabase.');
  }
  return data.memory;
}

export async function removeMemoryFromCloud(memoryId: string): Promise<void> {
  const resp = await fetch(
    `/api/memories?id=${encodeURIComponent(memoryId)}`,
    {
      method: 'DELETE',
      credentials: 'include',
    }
  );
  const data = (await resp.json()) as { ok?: boolean; error?: string };
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to delete memory from cloud storage.');
  }
}
