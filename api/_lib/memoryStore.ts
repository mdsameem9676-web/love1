import { del } from '@vercel/blob';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { LOVE_UNIVERSE_CONFIG } from '../../config/loveUniverse.js';
import type { MemoryItem, MemoryMediaType } from '../../src/types/universe.js';

export const ALLOWED_CONTENT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

interface SupabaseMemoryRow {
  id: string;
  category: MemoryItem['category'];
  title: string;
  date: string;
  description: string;
  media_type: MemoryMediaType;
  media_url: string | null;
  blob_pathname: string | null;
  sticker: string;
  rotation: number;
  is_default: boolean;
  is_deleted: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CloudConfigStatus {
  supabaseConfigured: boolean;
  blobConfigured: boolean;
  fullyConfigured: boolean;
  missing: string[];
}

export function getPublicBlobToken(): string | undefined {
  const token = process.env.PUBLIC_BLOB_READ_WRITE_TOKEN?.trim();
  return token ? token : undefined;
}

export function getCloudConfigStatus(): CloudConfigStatus {
  const missing: string[] = [];
  if (!getPublicBlobToken()) {
    missing.push('PUBLIC_BLOB_READ_WRITE_TOKEN');
  }
  if (!process.env.SUPABASE_URL?.trim()) {
    missing.push('SUPABASE_URL');
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    missing.push('SUPABASE_SERVICE_ROLE_KEY');
  }
  const blobConfigured = !missing.includes('PUBLIC_BLOB_READ_WRITE_TOKEN');
  const supabaseConfigured =
    !missing.includes('SUPABASE_URL') &&
    !missing.includes('SUPABASE_SERVICE_ROLE_KEY');
  return {
    supabaseConfigured,
    blobConfigured,
    fullyConfigured: supabaseConfigured && blobConfigured,
    missing,
  };
}

function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error(
      'Supabase database is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function isVercelBlobUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.hostname.endsWith('.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

export async function deletePublicBlobIfManaged(
  url: string | null | undefined
): Promise<void> {
  if (!isVercelBlobUrl(url)) return;
  const token = getPublicBlobToken();
  if (!token) return;
  await del(url, { token });
}

function mergeDefaultAndSavedMemories(
  savedItems: MemoryItem[],
  deletedIds: Set<string>
): MemoryItem[] {
  const savedById = new Map(savedItems.map((item) => [item.id, item]));
  const customItems = savedItems.filter(
    (item) =>
      !item.isDefault &&
      !LOVE_UNIVERSE_CONFIG.memories.some((def) => def.id === item.id) &&
      !deletedIds.has(item.id)
  );

  const mergedDefaults: MemoryItem[] = [];
  for (const def of LOVE_UNIVERSE_CONFIG.memories) {
    if (deletedIds.has(def.id)) continue;
    const override = savedById.get(def.id);
    mergedDefaults.push(override ? { ...def, ...override } : def);
  }

  return [...customItems, ...mergedDefaults];
}

export async function listPersistedMemories(): Promise<{
  configured: boolean;
  missing: string[];
  items: MemoryItem[];
}> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    return {
      configured: false,
      missing: status.missing,
      items: LOVE_UNIVERSE_CONFIG.memories,
    };
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('love_memories')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (error.message.toLowerCase().includes('permission denied')) {
      throw new Error(
        'Supabase query failed: permission denied for table love_memories. Make sure SUPABASE_SERVICE_ROLE_KEY uses your Secret key (sb_secret_... / service_role, NOT sb_publishable_), and run the updated supabase/schema.sql GRANT statements in Supabase SQL Editor.'
      );
    }
    throw new Error(`Supabase query failed: ${error.message}`);
  }

  const rows = (data ?? []) as SupabaseMemoryRow[];
  const deletedIds = new Set<string>();
  const savedItems: MemoryItem[] = [];

  for (const row of rows) {
    if (row.is_deleted) {
      deletedIds.add(row.id);
      continue;
    }

    savedItems.push({
      id: row.id,
      category: row.category,
      title: row.title,
      date: row.date,
      description: row.description,
      mediaType: row.media_type,
      mediaUrl: row.media_url ?? '',
      blobPathname: row.blob_pathname ?? undefined,
      sticker: row.sticker || '💖',
      rotation: Number.isFinite(row.rotation) ? row.rotation : 0,
      isDefault: row.is_default,
      createdAt: row.created_at ? Date.parse(row.created_at) : undefined,
      updatedAt: row.updated_at ? Date.parse(row.updated_at) : undefined,
    });
  }

  return {
    configured: status.fullyConfigured,
    missing: status.missing,
    items: mergeDefaultAndSavedMemories(savedItems, deletedIds),
  };
}

export async function upsertPersistedMemory(
  item: MemoryItem
): Promise<MemoryItem> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    throw new Error(
      `Cloud database not configured. Missing: ${status.missing.join(', ')}`
    );
  }

  const supabase = getSupabaseAdmin();
  const now = Date.now();
  const normalized: MemoryItem = {
    ...item,
    updatedAt: now,
    createdAt: item.createdAt ?? now,
  };

  // If replacing media on an existing memory, clean up the old Vercel Blob file
  const { data: existingRow } = await supabase
    .from('love_memories')
    .select('media_url')
    .eq('id', normalized.id)
    .maybeSingle();

  const previousUrl = (existingRow as { media_url?: string | null } | null)
    ?.media_url;
  if (previousUrl && previousUrl !== normalized.mediaUrl) {
    await deletePublicBlobIfManaged(previousUrl).catch((err) => {
      console.warn('[memories] Failed to delete replaced blob:', err);
    });
  }

  const rowPayload: SupabaseMemoryRow = {
    id: normalized.id,
    category: normalized.category,
    title: normalized.title,
    date: normalized.date,
    description: normalized.description,
    media_type: normalized.mediaType,
    media_url: normalized.mediaUrl,
    blob_pathname: normalized.blobPathname ?? null,
    sticker: normalized.sticker,
    rotation: normalized.rotation,
    is_default: Boolean(normalized.isDefault),
    is_deleted: false,
    updated_at: new Date(now).toISOString(),
  };

  const { error } = await supabase
    .from('love_memories')
    .upsert(rowPayload, { onConflict: 'id' });

  if (error) {
    throw new Error(`Failed to save memory in Supabase: ${error.message}`);
  }

  return normalized;
}

export async function deletePersistedMemory(id: string): Promise<void> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    throw new Error(
      `Cloud database not configured. Missing: ${status.missing.join(', ')}`
    );
  }

  const supabase = getSupabaseAdmin();
  const isDefault = LOVE_UNIVERSE_CONFIG.memories.some((m) => m.id === id);

  const { data: existingRow } = await supabase
    .from('love_memories')
    .select('media_url')
    .eq('id', id)
    .maybeSingle();

  const existingUrl = (existingRow as { media_url?: string | null } | null)
    ?.media_url;
  await deletePublicBlobIfManaged(existingUrl);

  if (isDefault) {
    const def = LOVE_UNIVERSE_CONFIG.memories.find((m) => m.id === id)!;
    const { error } = await supabase.from('love_memories').upsert(
      {
        id: def.id,
        category: def.category,
        title: def.title,
        date: def.date,
        description: def.description,
        media_type: def.mediaType,
        media_url: null,
        blob_pathname: null,
        sticker: def.sticker,
        rotation: def.rotation,
        is_default: true,
        is_deleted: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      throw new Error(`Failed to delete default memory: ${error.message}`);
    }
    return;
  }

  const { error } = await supabase.from('love_memories').delete().eq('id', id);
  if (error) {
    throw new Error(`Failed to delete memory from Supabase: ${error.message}`);
  }
}
