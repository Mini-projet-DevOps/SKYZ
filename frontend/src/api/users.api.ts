import type { UserRole } from '../auth/session';
import { apiFetch, json, query } from './client';
import type { Page, User } from './types';

export interface NewUser {
  email: string;
  motDePasse: string;
  nom: string;
  prenom: string;
  role: UserRole;
  classeId?: number;
}

export interface UserFilters {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole | '';
  classeId?: number;
  sortBy?: 'nom' | 'prenom' | 'email' | 'createdAt';
  order?: 'asc' | 'desc';
}

export const usersApi = {
  me: () => apiFetch<User>('/users/me'),
  list: (filters: UserFilters = {}) => apiFetch<Page<User>>(`/users${query(filters)}`),
  create: (data: NewUser) => apiFetch<User>('/users', json('POST', data)),
  update: (id: number, data: Partial<Pick<User, 'nom' | 'prenom' | 'email'>>) =>
    apiFetch<User>(`/users/${id}`, json('PATCH', data)),
  changeRole: (id: number, role: UserRole) => apiFetch<User>(`/users/${id}/role`, json('PATCH', { role })),
  assignClasse: (id: number, classeId: number | null) =>
    apiFetch<User>(`/users/${id}/classe`, json('PATCH', { classeId })),
  resetPassword: (id: number, nouveauMotDePasse: string) =>
    apiFetch<void>(`/users/${id}/password`, json('PATCH', { nouveauMotDePasse })),
  revokeSession: (id: number) => apiFetch<void>(`/users/${id}/session`, { method: 'DELETE' }),
  remove: (id: number) => apiFetch<void>(`/users/${id}`, { method: 'DELETE' }),
};
