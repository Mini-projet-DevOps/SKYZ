import { apiFetch, json } from './client';
import type { Classe } from './types';

export type ClasseInput = { nom: string; niveau: string };

export const classesApi = {
  list: () => apiFetch<Classe[]>('/classes'),
  create: (data: ClasseInput) => apiFetch<Classe>('/classes', json('POST', data)),
  update: (id: number, data: Partial<ClasseInput>) => apiFetch<Classe>(`/classes/${id}`, json('PATCH', data)),
  remove: (id: number) => apiFetch<void>(`/classes/${id}`, { method: 'DELETE' }),
};
