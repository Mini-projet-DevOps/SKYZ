import { apiFetch } from './client';
import type { Stats } from './types';

export interface Inscriptions {
  total: number;
  precedent: number;
  evolution: number | null;
  serie: { label: string; value: number }[];
}

export const statsApi = {
  overview: () => apiFetch<Stats>('/stats'),
  inscriptions: (jours: number) =>
    apiFetch<Inscriptions>(`/stats/inscriptions?jours=${jours}`),
};