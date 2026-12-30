import { clearSession, saveSession, type SessionResponse } from '../auth/session';
import { apiFetch, json, refreshSession } from './client';

export const authApi = {
  async login(email: string, password: string) {
    console.log('authApi.login', email, password);
    const session = await apiFetch<SessionResponse>(
      '/api/auth/login',
      json('POST', { email: email.trim().toLowerCase(), password }),
    );
    saveSession(session);
    return session;
  },

  refresh: refreshSession,

  async logout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      clearSession(); // on déconnecte même si le serveur ne répond pas
    }
  },
};
