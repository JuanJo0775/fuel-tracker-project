import { useSyncExternalStore } from 'react';

const KEY = 'fuel-tracker:aviso-cookies';
const listeners = new Set();
let dismissedInMemory = false; // Para cuando el almacenamiento está bloqueado.

function dismissed() {
  try {
    return localStorage.getItem(KEY) === '1' || dismissedInMemory;
  } catch {
    return dismissedInMemory;
  }
}

export function dismissCookieNotice() {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    dismissedInMemory = true;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useCookieNoticeDismissed = () => useSyncExternalStore(subscribe, dismissed);
