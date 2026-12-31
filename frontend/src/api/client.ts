import { clearSession, getToken, saveSession, type SessionResponse } from '../auth/session';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const REFRESH_URL = '/api/auth/refreshToken';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function send(endpoint: string, options: RequestInit) {
  const token = getToken();
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  try {
    // credentials : indispensable pour le cookie du refresh token
    return await fetch(`${API_URL}${endpoint}`, { ...options, headers, credentials: 'include' });
  } catch {
    throw new ApiError(0, 'Serveur injoignable');
  }
}

let pending: Promise<boolean> | null = null;

async function doRefresh(staleToken: string | null): Promise<boolean> {
  // Un autre onglet a déjà renouvelé le token pendant l'attente du verrou
  if (getToken() && getToken() !== staleToken) return true;

  const response = await send(REFRESH_URL, {});
  if (!response.ok) {
    if (response.status === 401) clearSession();
    return false;
  }
  saveSession((await response.json()) as SessionResponse);
  return true;
}

/** Un seul refresh à la fois : la rotation rend l'ancien token inutilisable. */
export function refreshSession(): Promise<boolean> {
  const stale = getToken();
  pending ??= (
    navigator.locks
      ? navigator.locks.request('skyz-refresh', () => doRefresh(stale))
      : doRefresh(stale)
  ).finally(() => {
    pending = null;
  }) as Promise<boolean>;
  return pending;
}

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  let response = await send(endpoint, options);

  if (response.status === 401 && !endpoint.startsWith('/api/auth/') && (await refreshSession())) {
    response = await send(endpoint, options);
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string | string[] };
    const message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    throw new ApiError(response.status, message || `Erreur HTTP ${response.status}`);
  }

  // 204 No Content : pas de JSON à lire
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const json = (method: string, body: unknown): RequestInit => ({
  method,
  body: JSON.stringify(body),
});

export function query(params: object) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== '');
  return entries.length ? `?${new URLSearchParams(entries.map(([k, v]) => [k, String(v)]))}` : '';
}
