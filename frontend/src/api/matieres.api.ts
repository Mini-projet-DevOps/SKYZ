import { apiFetch, json } from './client';
import type { Matiere } from './types';

export type MatiereInput = { nom: string };

export const matieresApi = {
  list: () => apiFetch<Matiere[]>('/matieres'),
  create: (data: MatiereInput) => apiFetch<Matiere>('/matieres', json('POST', data)),
  update: (id: number, data: Partial<MatiereInput>) => apiFetch<Matiere>(`/matieres/${id}`, json('PATCH', data)),
  remove: (id: number) => apiFetch<void>(`/matieres/${id}`, { method: 'DELETE' }),
};
