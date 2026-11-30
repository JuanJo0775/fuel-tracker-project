export class AuthError extends Error {
  constructor(code, cause) {
    super(code, { cause });
    this.code = code;
  }
}

function errorCode(error) {
  if (error.status === 429) return 'limite';
  if (error.code === 'invalid_credentials') return 'credenciales';
  if (error.code === 'weak_password' || error.code === 'same_password') return 'clave';
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return 'conexion';
  if (error instanceof TypeError) return 'conexion';
  return 'desconocido';
}

async function run(operation) {
  let result;
  try {
    result = await operation();
  } catch (error) {
    throw new AuthError(errorCode(error), error);
  }
  if (result.error) throw new AuthError(errorCode(result.error), result.error);
}

export function createAuthRepository({ auth }) {
  let state = { status: 'cargando', session: null };
  const listeners = new Set();
  const publish = (status, session) => {
    state = { status, session };
    listeners.forEach((listener) => listener(state));
  };

  // Se escucha desde la creación: el evento de recuperación puede llegar antes que la interfaz.
  auth.onAuthStateChange((event, session) => {
    if (!session) publish('sin-sesion', null);
    else if (event === 'PASSWORD_RECOVERY' || state.status === 'recuperacion') {
      publish('recuperacion', session);
    } else publish('con-sesion', session);
  });

  return {
    subscribe(listener) {
      listeners.add(listener);
      listener(state);
      return () => listeners.delete(listener);
    },
    signIn: (email, password) => run(() => auth.signInWithPassword({ email, password })),
    signOut: () => run(() => auth.signOut({ scope: 'local' })),
    requestPasswordReset: (email, redirectTo) =>
      run(() => auth.resetPasswordForEmail(email, { redirectTo })),
    async updatePassword(password) {
      await run(() => auth.updateUser({ password }));
      publish('con-sesion', state.session);
    },
  };
}
