import { ChartColumn, Plus, Route, Settings } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import SessionNotice from '../../features/tankings/SessionNotice.jsx';
import Brand from '../brand/Brand.jsx';

// Barra inferior en el celular; lateral desde 900 px.
const link =
  'flex min-h-14 flex-col items-center justify-center gap-1 text-sm text-suave aria-[current=page]:font-bold aria-[current=page]:text-acento min-[900px]:flex-row min-[900px]:justify-start min-[900px]:gap-3 min-[900px]:rounded-xl min-[900px]:px-4 min-[900px]:text-lg min-[900px]:aria-[current=page]:bg-panel';

export default function AppShell() {
  return (
    <div className="min-h-dvh min-[900px]:flex">
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 items-end border-t border-linea bg-barra pb-[env(safe-area-inset-bottom)] min-[900px]:sticky min-[900px]:top-0 min-[900px]:flex min-[900px]:h-dvh min-[900px]:w-60 min-[900px]:flex-col min-[900px]:items-stretch min-[900px]:gap-1 min-[900px]:border-t-0 min-[900px]:border-r min-[900px]:p-4"
      >
        <div className="mb-6 hidden min-[900px]:block">
          <Brand className="text-xl" />
        </div>
        <NavLink to="/" end className={link}>
          <ChartColumn aria-hidden="true" />
          Resumen
        </NavLink>
        <NavLink to="/registrar" className={link}>
          <span className="-mt-8 grid size-14 place-items-center rounded-2xl border-4 border-barra bg-acento text-sobre-acento min-[900px]:mt-0 min-[900px]:size-8 min-[900px]:rounded-lg min-[900px]:border-0">
            <Plus aria-hidden="true" strokeWidth={3} />
          </span>
          Registrar
        </NavLink>
        <NavLink to="/historial" className={link}>
          <Route aria-hidden="true" />
          Historial
        </NavLink>
      </nav>
      {/* Arriba a la derecha en el celular; al pie del lateral en el computador. */}
      <NavLink
        to="/ajustes"
        aria-label="Ajustes"
        className="btn-icono absolute top-2 right-3 z-10 aria-[current=page]:text-acento min-[900px]:fixed min-[900px]:top-auto min-[900px]:right-auto min-[900px]:bottom-4 min-[900px]:left-4 min-[900px]:flex min-[900px]:w-52 min-[900px]:justify-start min-[900px]:gap-3 min-[900px]:px-4"
      >
        <Settings aria-hidden="true" />
        <span className="hidden min-[900px]:inline">Ajustes</span>
      </NavLink>
      <main className="mx-auto w-full max-w-xl px-4 pt-4 pb-28 min-[900px]:max-w-5xl min-[900px]:px-8 min-[900px]:pb-8">
        <SessionNotice />
        <Outlet />
      </main>
    </div>
  );
}
