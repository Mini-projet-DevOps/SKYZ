import { apiFetch, json } from './client';
import type { Child } from './types';

export const parentsApi = {
  children: (parentId: number) => apiFetch<Child[]>(`/users/${parentId}/enfants`),
  myChildren: () => apiFetch<Child[]>('/users/me/enfants'),
  link: (parentId: number, enfantId: number) =>
    apiFetch<Child[]>(`/users/${parentId}/enfants`, json('POST', { enfantId })),
  unlink: (parentId: number, enfantId: number) =>
    apiFetch<void>(`/users/${parentId}/enfants/${enfantId}`, { method: 'DELETE' }),
};
