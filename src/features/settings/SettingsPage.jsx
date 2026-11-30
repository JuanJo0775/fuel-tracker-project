import { LogOut } from 'lucide-react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import AppearancePanel from '../appearance/AppearancePanel.jsx';
import { useAuth } from '../auth/useAuth.js';
import { useSubmit } from '../auth/useSubmit.js';
import InstallPanel from '../pwa/InstallPanel.jsx';
import { useTankings } from '../tankings/useTankings.js';

export default function SettingsPage() {
  const { repository } = useAuth();
  const { service, pending: queue } = useTankings();
  const { pending, error, submit } = useSubmit();
  const [asking, setAsking] = useState(false);

  // Salir borra la copia y la cola de este dispositivo.
  function signOut() {
    setAsking(false);
    submit(async () => {
      await service.clear();
      try {
        await repository.signOut();
      } catch (failure) {
        service.reopen();
        throw failure;
      }
    });
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Ajustes</h1>
      <AppearancePanel />
      <InstallPanel />
      <section aria-labelledby="sesion" className="rounded-2xl bg-panel p-4">
        <h2 id="sesion" className="mb-2 text-xl font-bold">
          Sesión
        </h2>
        {queue.length > 0 && <p className="mb-2">Tanqueos sin enviar: {queue.length}.</p>}
        <button
          type="button"
          disabled={pending}
          className="btn btn-secundario"
          onClick={() => (queue.length > 0 ? setAsking(true) : signOut())}
        >
          <LogOut aria-hidden="true" size={20} />
          Cerrar sesión
        </button>
        {error && (
          <p role="alert" className="mt-2 text-alerta">
            {error}
          </p>
        )}
      </section>
      {asking && (
        <ConfirmDialog
          title="Cerrar sesión"
          message={`Tienes ${queue.length} sin enviar. Si cierras sesión se descartan.`}
          action="Cerrar y descartar"
          onConfirm={signOut}
          onClose={() => setAsking(false)}
        />
      )}
    </div>
  );
}
