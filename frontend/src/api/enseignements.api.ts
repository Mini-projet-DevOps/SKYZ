import { apiFetch, json, query } from './client';
import type { Enseignement } from './types';

export interface EnseignementInput {
  classeId: number;
  matiereId: number;
  enseignantId: number;
  coefficient: number;
}

export const enseignementsApi = {
  list: (filters: { classeId?: number; enseignantId?: number } = {}) =>
    apiFetch<Enseignement[]>(`/enseignements${query(filters)}`),
  create: (data: EnseignementInput) => apiFetch<Enseignement>('/enseignements', json('POST', data)),
  update: (id: number, data: Partial<Pick<EnseignementInput, 'enseignantId' | 'coefficient'>>) =>
    apiFetch<Enseignement>(`/enseignements/${id}`, json('PATCH', data)),
  remove: (id: number) => apiFetch<void>(`/enseignements/${id}`, { method: 'DELETE' }),
};
