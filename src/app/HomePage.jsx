import { useAuth } from '../features/auth/useAuth.js';
import { useSubmit } from '../features/auth/useSubmit.js';

export default function HomePage() {
  const { repository } = useAuth();
  const { pending, error, submit } = useSubmit();

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-semibold">Fuel Tracker</h1>
      <p className="mt-2 text-slate-600">Control de combustible. En construcción.</p>
      <button
        type="button"
        disabled={pending}
        className="mt-6 rounded-md border border-slate-300 px-4 py-2 disabled:opacity-50"
        onClick={() => submit(() => repository.signOut())}
      >
        Cerrar sesión
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </main>
  );
}
