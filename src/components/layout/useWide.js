import { useSyncExternalStore } from 'react';

const query = () => window.matchMedia?.('(min-width: 900px)');

function subscribe(listener) {
  const media = query();
  media?.addEventListener('change', listener);
  return () => media?.removeEventListener('change', listener);
}

export const useWide = () => useSyncExternalStore(subscribe, () => query()?.matches === true);
