export type UserRole = 'ADMIN' | 'DIRECTION' | 'ENSEIGNANT' | 'PARENT' | 'ELEVE';

/** Forme supposée de la réponse de AuthHelper.sendToken. */
export interface SessionResponse {
  accessToken: string;
  username: string;
  role: UserRole;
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

export function saveSession({ accessToken, username, role }: SessionResponse) {
  if (!accessToken || !HOME[role]) throw new Error('Réponse de connexion inattendue');
  localStorage.setItem('skyz_token', accessToken);
  localStorage.setItem('skyz_role', role);
  localStorage.setItem('skyz_user_name', username);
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
