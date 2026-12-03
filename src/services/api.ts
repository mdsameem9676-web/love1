import type { LoveUniverseConfig } from '../types/universe';

export interface LoginResponse {
  ok: boolean;
  authenticated?: boolean;
  role?: 'girlfriend' | 'admin';
  message?: string;
}

export interface SessionResponse {
  authenticated: boolean;
  adminAuthenticated?: boolean;
}

export interface UniverseResponse {
  ok: boolean;
  config?: LoveUniverseConfig;
  error?: string;
}

export async function checkAuthSession(): Promise<SessionResponse> {
  const res = await fetch('/api/auth/session', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    return { authenticated: false };
  }
  return (await res.json()) as SessionResponse;
}

export async function loginWithSecretPassword(
  password: string
): Promise<LoginResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password }),
  });

  const data = (await res.json()) as LoginResponse;
  return data;
}

export async function logoutSession(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
}

export async function fetchProtectedUniverse(): Promise<LoveUniverseConfig> {
  const res = await fetch('/api/universe', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error('Failed to load protected Love Universe');
  }
  const data = (await res.json()) as UniverseResponse;
  if (!data.ok || !data.config) {
    throw new Error(data.error ?? 'Missing universe configuration');
  }
  return data.config;
}

export async function resolveBlobUploadError(
  err: unknown,
  handleUploadUrl: string,
  pathname: string,
  clientPayload: string
): Promise<Error> {
  const fallbackMsg = err instanceof Error ? err.message : 'Cloud upload failed.';
  if (!fallbackMsg.toLowerCase().includes('client token')) {
    return err instanceof Error ? err : new Error(fallbackMsg);
  }

  try {
    const resp = await fetch(handleUploadUrl, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'blob.generate-client-token',
        payload: { pathname, clientPayload, multipart: false },
      }),
    });
    if (!resp.ok) {
      const data = (await resp.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (data?.error) {
        return new Error(data.error);
      }
    }
  } catch {
    // Fall back to configuration message below
  }

  return new Error(
    'Public Vercel Blob storage is not configured yet. Connect your Public Vercel Blob store and set PUBLIC_BLOB_READ_WRITE_TOKEN in .env.local (locally) or Vercel Environment Variables (deployed).'
  );
}
