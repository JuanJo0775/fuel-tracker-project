import { describe, expect, test, vi } from 'vitest';
import { createAuthRepository } from '../../../src/infrastructure/supabase/authRepository.js';

const session = { user: { id: 'u1' } };

function setup(results = {}) {
  let emit;
  const ok = async () => ({ error: null });
  const auth = {
    onAuthStateChange: (callback) => {
      emit = callback;
    },
    signInWithPassword: vi.fn(results.signIn ?? ok),
    signOut: vi.fn(ok),
    resetPasswordForEmail: vi.fn(ok),
    updateUser: vi.fn(ok),
  };
  const repository = createAuthRepository({ auth });
  let state;
  const listen = () => repository.subscribe((next) => (state = next));
  return { auth, repository, listen, emit: (...args) => emit(...args), state: () => state };
}

describe('authRepository', () => {
  test('empieza cargando y sigue los cambios de sesión', () => {
    const t = setup();
    t.listen();
    expect(t.state().status).toBe('cargando');
    t.emit('INITIAL_SESSION', null);
    expect(t.state().status).toBe('sin-sesion');
    t.emit('SIGNED_IN', session);
    expect(t.state()).toEqual({ status: 'con-sesion', session });
  });

  test('un oyente tardío recibe la recuperación emitida antes', () => {
    const t = setup();
    t.emit('PASSWORD_RECOVERY', session);
    t.emit('INITIAL_SESSION', session);
    t.listen();
    expect(t.state().status).toBe('recuperacion');
  });

  test('cambiar la contraseña termina la recuperación', async () => {
    const t = setup();
    t.emit('PASSWORD_RECOVERY', session);
    t.listen();
    await t.repository.updatePassword('nueva-clave-1');
    expect(t.state().status).toBe('con-sesion');
  });

  test('cierra solo la sesión de este dispositivo', async () => {
    const t = setup();
    await t.repository.signOut();
    expect(t.auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  test.each([
    [{ code: 'invalid_credentials', status: 400 }, 'credenciales'],
    [{ name: 'AuthRetryableFetchError', status: 0 }, 'conexion'],
    [{ status: 429 }, 'limite'],
    [{ code: 'weak_password', status: 422 }, 'clave'],
    [{ status: 500 }, 'desconocido'],
  ])('traduce el error %o', async (error, code) => {
    const t = setup({ signIn: async () => ({ error }) });
    await expect(t.repository.signIn('a@example.test', 'x')).rejects.toMatchObject({ code });
  });

  test('una excepción de red es un error de conexión', async () => {
    const t = setup({
      signIn: async () => {
        throw new TypeError('Failed to fetch');
      },
    });
    await expect(t.repository.signIn('a@example.test', 'x')).rejects.toMatchObject({
      code: 'conexion',
    });
  });
});
