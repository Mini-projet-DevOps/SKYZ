export type UserRole = 'ADMIN' | 'DIRECTION' | 'ENSEIGNANT' | 'PARENT' | 'ELEVE';

/** Forme supposée de la réponse de AuthHelper.sendToken. */
export interface SessionResponse {
  accessToken: string;
  username: string;
  role: UserRole;
  data?: {
    accessToken: string;
    username: string;
    role: UserRole;
  };
}

export interface SessionUser {
  name: string;
  role: UserRole;
}

export const HOME: Record<UserRole, string> = {
  ADMIN: '/admin',
  DIRECTION: '/direction',
  ENSEIGNANT: '/enseignant',
  PARENT: '/famille',
  ELEVE: '/famille',
};

const CHANGE = 'skyz:session';

export const getToken = () => localStorage.getItem('skyz_token');

export function saveSession(response: SessionResponse) {
  const body = (response?.data ?? response ?? {}) as Record<string, unknown> & {
    accessToken?: string;
    access_token?: string;
    token?: string;
    username?: string;
    role?: UserRole;
    user?: { role?: UserRole };
  };
  const token = body.accessToken ?? body.access_token ?? body.token;
  const fields = Object.keys(body).join(', ') || 'aucun';

  if (!token) throw new Error(`Token absent. Champs reçus : ${fields}`);

  let payload: { role?: UserRole; email?: string } = {};
  try {
    payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    // token illisible : on se fie à la réponse
  }

  const role = body.role ?? body.user?.role ?? payload.role;
  if (!role || !HOME[role]) throw new Error(`Rôle introuvable. Champs reçus : ${fields}`);

  localStorage.setItem('skyz_token', token);
  localStorage.setItem('skyz_role', role);
  localStorage.setItem('skyz_user_name', body.username ?? payload.email ?? '');
  window.dispatchEvent(new Event(CHANGE));
}

export function clearSession() {
  ['skyz_token', 'skyz_role', 'skyz_user_name'].forEach((k) => localStorage.removeItem(k));
  window.dispatchEvent(new Event(CHANGE));
}

/** Chaîne stable, pour useSyncExternalStore. */
export const sessionSnapshot = () =>
  getToken()
    ? JSON.stringify({
        name: localStorage.getItem('skyz_user_name') ?? '',
        role: localStorage.getItem('skyz_role'),
      })
    : '';

export function subscribeSession(callback: () => void) {
  window.addEventListener(CHANGE, callback);
  window.addEventListener('storage', callback); // synchronise les onglets
  return () => {
    window.removeEventListener(CHANGE, callback);
    window.removeEventListener('storage', callback);
  };
}
