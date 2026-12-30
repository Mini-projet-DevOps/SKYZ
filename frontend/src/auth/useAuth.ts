import { useSyncExternalStore } from 'react';
import { sessionSnapshot, subscribeSession, type SessionUser } from './session';

export function useAuth(): SessionUser | null {
  const snapshot = useSyncExternalStore(subscribeSession, sessionSnapshot);
  return snapshot ? (JSON.parse(snapshot) as SessionUser) : null;
}
