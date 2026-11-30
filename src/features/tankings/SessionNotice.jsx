import { useAuth } from '../auth/useAuth.js';
import { useSubmit } from '../auth/useSubmit.js';
import { useTankings } from './useTankings.js';

// Salir desde aquí conserva la copia y la cola: se envían al volver a entrar.
export default function SessionNotice() {
  const { repository } = useAuth();
  const { needsSession, online } = useTankings();
  const { pending, error, submit } = useSubmit();

  if (!needsSession || !online) return null;

  return (
    <div role="alert" className="mb-4 rounded-xl border border-alerta p-3">
      <p className="mb-2">
        Tu sesión venció. Vuelve a entrar para sincronizar; lo guardado aquí se conserva.
      </p>
      <button
        type="button"
        disabled={pending}
        className="btn btn-secundario"
        onClick={() => submit(() => repository.signOut())}
      >
        Volver a entrar
      </button>
      {error && <p className="mt-2 text-alerta">{error}</p>}
    </div>
  );
}
