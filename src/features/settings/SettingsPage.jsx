import { ChevronRight, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import AppearancePanel from '../appearance/AppearancePanel.jsx';
import { useAuth } from '../auth/useAuth.js';
import { useSubmit } from '../auth/useSubmit.js';
import { isInstalled } from '../pwa/platform.js';
import { useTankings } from '../tankings/useTankings.js';

function Section({ id, title, children }) {
  return (
    <section aria-labelledby={id} className="rounded-2xl bg-panel p-4">
      <h2 id={id} className="mb-1 text-xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ to, title, detail }) {
  return (
    <Link to={to} aria-label={title} className="flex min-h-14 items-center justify-between gap-3">
      <span>
        <span className="block font-semibold">{title}</span>
        {detail && <span className="block text-sm text-suave">{detail}</span>}
      </span>
      <ChevronRight aria-hidden="true" className="text-suave" />
    </Link>
  );
}

export default function SettingsPage() {
  const { repository, session } = useAuth();
  const { service, queue, vehicle } = useTankings();
  const { pending, error, submit } = useSubmit();
  const [asking, setAsking] = useState(false);
  const installed = isInstalled();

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
      <Section id="vehiculos" title="Vehículos">
        <Row
          to="/ajustes/vehiculos"
          title="Administrar vehículos"
          detail={vehicle ? `En uso: ${vehicle.name}` : 'Agregar, editar y archivar.'}
        />
      </Section>
      <AppearancePanel />
      <Section id="app" title="La app">
        <Row
          to="/ajustes/app"
          title={installed ? 'App instalada' : 'Instalar la app'}
          detail={
            installed
              ? 'Instalada en este dispositivo. Ver la guía.'
              : 'Ábrela desde el icono, como cualquier app.'
          }
        />
      </Section>
      <Section id="privacidad" title="Privacidad">
        <Row to="/privacidad" title="Datos y cookies" detail="Qué se guarda y dónde." />
      </Section>
      <Section id="cuenta" title="Cuenta">
        {session.user.email && <p className="break-all text-suave">{session.user.email}</p>}
        <Row to="/nueva-clave" title="Cambiar contraseña" />
        {queue.length > 0 && <p className="mb-2">Tanqueos sin enviar: {queue.length}.</p>}
        <button
          type="button"
          disabled={pending}
          className="btn btn-secundario w-full"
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
      </Section>
      <details className="rounded-2xl bg-panel px-4">
        <summary className="min-h-14 cursor-pointer content-center font-semibold">
          Opciones avanzadas
        </summary>
        <Row to="/ajustes/app" title="Desinstalar la app" />
      </details>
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
