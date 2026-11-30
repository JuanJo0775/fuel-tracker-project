import { LogOut } from 'lucide-react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import AppearancePanel from '../appearance/AppearancePanel.jsx';
import { useAuth } from '../auth/useAuth.js';
import { useSubmit } from '../auth/useSubmit.js';
import InstallPanel from '../pwa/InstallPanel.jsx';
import { useTankings } from '../tankings/useTankings.js';

export default function SummaryPage() {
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
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Resumen</h1>
      <p className="text-suave">Las estadísticas llegan pronto.</p>
      {queue.length > 0 && <p>Tanqueos sin enviar: {queue.length}.</p>}
      <AppearancePanel />
      <InstallPanel />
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
        <p role="alert" className="text-alerta">
          {error}
        </p>
      )}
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
