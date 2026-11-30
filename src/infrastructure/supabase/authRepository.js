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
  if (error.status >= 500) return 'servidor';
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

const USER_KEY = 'fuel-tracker:usuario';
const RECOVERY_KEY = 'fuel-tracker:recuperacion';

// Recuerda quién entró para poder usar la app sin red cuando el token ya venció.
function userMemory(storage) {
  const safely = (operation) => {
    try {
      return operation();
    } catch {
      return null; // Almacenamiento bloqueado: sin red habrá que volver a entrar.
    }
  };
  return {
    read: () => safely(() => JSON.parse(storage.getItem(USER_KEY))),
    save: ({ id }) => safely(() => storage.setItem(USER_KEY, JSON.stringify({ id }))),
    forget: () => safely(() => storage.removeItem(USER_KEY)),
    // La recuperación pendiente sobrevive a una recarga.
    recovering: () => safely(() => storage.getItem(RECOVERY_KEY)) === 'si',
    startRecovery: () => safely(() => storage.setItem(RECOVERY_KEY, 'si')),
    endRecovery: () => safely(() => storage.removeItem(RECOVERY_KEY)),
  };
}

export function createAuthRepository({ auth }, { storage = globalThis.localStorage } = {}) {
  const remembered = userMemory(storage);
  let state = { status: 'cargando', session: null };
  const listeners = new Set();
  const publish = (status, session) => {
    state = { status, session };
    listeners.forEach((listener) => listener(state));
  };

  // Se escucha desde la creación: el evento de recuperación puede llegar antes que la interfaz.
  auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      remembered.forget();
      remembered.endRecovery();
    }
    if (event === 'PASSWORD_RECOVERY') remembered.startRecovery();
    if (session) remembered.save(session.user);
    const user = remembered.read();
    // La sesión vencida sin red llega vacía; una sesión revocada emite antes SIGNED_OUT.
    if (!session && event === 'INITIAL_SESSION' && user) publish('con-sesion', { user });
    else if (!session) publish('sin-sesion', null);
    else if (
      event === 'PASSWORD_RECOVERY' ||
      state.status === 'recuperacion' ||
      remembered.recovering()
    ) {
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
      remembered.endRecovery();
      publish('con-sesion', state.session);
    },
  };
}
