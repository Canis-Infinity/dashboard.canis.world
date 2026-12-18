'use client';

import { useSyncExternalStore } from 'react';
import { hasBrowserToken } from '@/middlewares/clientGuards';

function subscribe(notify: () => void) {
  window.addEventListener('storage', notify);
  return () => window.removeEventListener('storage', notify);
}

export function useAuth() {
  return useSyncExternalStore(subscribe, hasBrowserToken, () => true);
}
