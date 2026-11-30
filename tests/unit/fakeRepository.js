import { vi } from 'vitest';

export function fakeRepository(status) {
  const sessionFor = (next) => (next === 'con-sesion' ? { user: { id: 'u1' } } : null);
  let state = { status, session: sessionFor(status) };
  const listeners = new Set();
  return {
    set(next) {
      state = { status: next, session: sessionFor(next) };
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
