import { apiFetch, json } from './client';
import type { Trimestre } from './types';

export type TrimestreInput = { nom: string; dateDebut: string; dateFin: string; maxEvaluationsParJour: number };

export const trimestresApi = {
  list: () => apiFetch<Trimestre[]>('/trimestres'),
  create: (data: TrimestreInput) => apiFetch<Trimestre>('/trimestres', json('POST', data)),
  update: (id: number, data: Partial<TrimestreInput>) => apiFetch<Trimestre>(`/trimestres/${id}`, json('PATCH', data)),
  remove: (id: number) => apiFetch<void>(`/trimestres/${id}`, { method: 'DELETE' }),
};
