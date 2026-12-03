import { upload } from '@vercel/blob/client';
import type { BoyChallengeCard, GameSettingsData } from '../types/universe';

export const ACCEPTED_BOY_PHOTO_EXT = '.jpg,.jpeg,.png,.webp';
const BOY_PHOTO_MIME_SET = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);
const MAX_BOY_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export function inferBoyPhotoMime(file: File): string {
  if (file.type) {
    return file.type === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase();
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return '';
}

export function validateBoyPhotograph(
  file: File
): { ok: true; mimeType: string } | { ok: false; error: string } {
  const mime = inferBoyPhotoMime(file);
  if (!BOY_PHOTO_MIME_SET.has(mime)) {
    return {
      ok: false,
      error: 'Please choose a valid photograph format: JPG, JPEG, PNG, or WEBP.',
    };
  }
  if (file.size > MAX_BOY_IMAGE_BYTES) {
    return {
      ok: false,
      error: 'Photograph exceeds 10 MB. Please choose a smaller image.',
    };
  }
  return { ok: true, mimeType: mime };
}

/**
 * Optimizes large photographs client-side before uploading to Vercel Blob
 * so gallery loading and mobile performance stay fast.
 */
export async function optimizeBoyPhotograph(file: File): Promise<File> {
  const validation = validateBoyPhotograph(file);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  // Skip re-encoding if already lightweight (< 900 KB)
  if (file.size < 900 * 1024) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read image'));
      el.src = objectUrl;
    });

    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const outputMime =
      validation.mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputMime, 0.86)
    );
    if (!blob || blob.size >= file.size) return file;

    return new File([blob], file.name, { type: outputMime });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface JealousyFetchResult {
  configured: boolean;
  missing: string[];
  isAdmin: boolean;
  items: BoyChallengeCard[];
}

export async function fetchBoyChallenges(): Promise<JealousyFetchResult> {
  const resp = await fetch('/api/jealousy', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  const data = (await resp.json()) as {
    ok: boolean;
    configured?: boolean;
    missing?: string[];
    isAdmin?: boolean;
    items?: BoyChallengeCard[];
    error?: string;
  };
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load Jealous Boyfriend Zone.');
  }
  return {
    configured: Boolean(data.configured),
    missing: Array.isArray(data.missing) ? data.missing : [],
    isAdmin: Boolean(data.isAdmin),
    items: Array.isArray(data.items) ? data.items : [],
  };
}

export async function uploadBoyPhotoToVercelBlob(
  rawFile: File,
  onProgress?: (percent: number) => void
): Promise<{ imageUrl: string; blobPathname: string }> {
  const file = await optimizeBoyPhotograph(rawFile);
  const mime = inferBoyPhotoMime(file) || 'image/jpeg';
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const pathname = `jealousy-boys/${Date.now()}-${safeName}`;

  onProgress?.(5);

  const blob = await upload(pathname, file, {
    access: 'public',
    handleUploadUrl: '/api/jealousy/upload',
    contentType: mime,
    clientPayload: JSON.stringify({ sizeBytes: file.size, mimeType: mime }),
    onUploadProgress: (evt) => {
      onProgress?.(Math.max(5, Math.min(98, Math.round(evt.percentage))));
    },
  });

  onProgress?.(100);
  return { imageUrl: blob.url, blobPathname: blob.pathname };
}

export async function saveBoyChallengeToCloud(
  card: BoyChallengeCard,
  isEdit: boolean
): Promise<BoyChallengeCard> {
  const resp = await fetch('/api/jealousy', {
    method: isEdit ? 'PATCH' : 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ card }),
  });
  const data = (await resp.json()) as {
    ok: boolean;
    card?: BoyChallengeCard;
    error?: string;
  };
  if (!resp.ok || !data.ok || !data.card) {
    throw new Error(data.error || 'Failed to save boy challenge.');
  }
  return data.card;
}

export async function deleteBoyChallengeFromCloud(id: string): Promise<void> {
  const resp = await fetch(`/api/jealousy?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = (await resp.json()) as { ok?: boolean; error?: string };
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to delete boy card.');
  }
}

export async function reorderBoyChallengesInCloud(
  orderedIds: string[]
): Promise<void> {
  const resp = await fetch('/api/jealousy', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderedIds }),
  });
  const data = (await resp.json()) as { ok?: boolean; error?: string };
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to reorder boy cards.');
  }
}

export async function unlockOwnerPrepMode(adminKey: string): Promise<boolean> {
  const resp = await fetch('/api/jealousy/admin', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminKey }),
  });
  const data = (await resp.json()) as { ok?: boolean; isAdmin?: boolean; error?: string };
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Invalid Owner Prep key.');
  }
  return Boolean(data.isAdmin);
}

export async function lockOwnerPrepMode(): Promise<void> {
  await fetch('/api/jealousy/admin', {
    method: 'DELETE',
    credentials: 'include',
  });
}

/* Optional lightweight Web Audio SFX (zero external audio dependencies) */
export function playPlayfulSound(
  kind: 'happy' | 'dramatic' | 'hug',
  muted: boolean
): void {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      kind === 'dramatic'
        ? [392, 349.23, 311.13]
        : kind === 'hug'
          ? [523.25, 659.25, 783.99, 1046.5]
          : [523.25, 659.25, 783.99];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'dramatic' ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const startAt = ctx.currentTime + idx * 0.11;
      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.06, startAt + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + 0.3);
    });
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Ignore audio context restrictions cleanly
  }
}

export async function fetchRuntimeGameState(): Promise<{
  configured: boolean;
  settings: GameSettingsData;
  cards: BoyChallengeCard[];
}> {
  const resp = await fetch('/api/game/state', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load Jealous Boyfriend Zone');
  }
  return {
    configured: Boolean(data.configured),
    settings: data.settings as GameSettingsData,
    cards: (data.cards as BoyChallengeCard[]) ?? [],
  };
}

export async function startConsentedSessionApi(
  startingJealousy: number
): Promise<string | null> {
  const resp = await fetch('/api/game/submit', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'start',
      consentGiven: true,
      startingJealousy,
    }),
  });
  const data = (await resp.json()) as { sessionId?: string | null };
  return data.sessionId ?? null;
}

export async function submitConsentedAnswerApi(payload: {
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
}): Promise<void> {
  await fetch('/api/game/submit', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'answer',
      consentGiven: true,
      ...payload,
    }),
  });
}

export async function completeConsentedGameApi(payload: {
  sessionId: string;
  finalJealousyLevel: number;
  finalSecretOptionLabel: string;
  finalSecretOptionText: string;
  finalSecretReaction: string;
}): Promise<void> {
  await fetch('/api/game/submit', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'complete',
      consentGiven: true,
      ...payload,
    }),
  });
}
