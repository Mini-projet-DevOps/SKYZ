import { apiFetch } from './client';
import type { Stats } from './types';

export const statsApi = {
  overview: () => apiFetch<Stats>('/stats'),
};
