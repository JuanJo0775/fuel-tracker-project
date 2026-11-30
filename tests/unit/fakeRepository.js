import { vi } from 'vitest';

export function fakeRepository(status) {
  let state = { status, session: null };
  const listeners = new Set();
  return {
    set(next) {
      state = { status: next, session: null };
      listeners.forEach((listener) => listener(state));
    },
    subscribe(listener) {
      listeners.add(listener);
      listener(state);
      return () => listeners.delete(listener);
    },
    signIn: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
    requestPasswordReset: vi.fn(async () => {}),
    updatePassword: vi.fn(async () => {}),
  };
}
