import { ChartColumn, Plus, Route, Settings } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import SessionNotice from '../../features/tankings/SessionNotice.jsx';
import StatusBanners from '../../features/tankings/StatusBanners.jsx';
import Brand from '../brand/Brand.jsx';
import { useWide } from './useWide.js';

// Celular: cabecera con ajustes y barra inferior. Desde 900 px: todo en la cabecera.
const link =
  'flex min-h-14 flex-col items-center justify-center gap-1 text-sm text-suave aria-[current=page]:font-bold aria-[current=page]:text-acento min-[900px]:min-h-11 min-[900px]:flex-row min-[900px]:gap-2 min-[900px]:rounded-xl min-[900px]:px-4 min-[900px]:text-lg min-[900px]:aria-[current=page]:bg-panel';

const register =
  'flex min-h-14 flex-col items-center justify-center gap-1 text-sm text-suave aria-[current=page]:font-bold aria-[current=page]:text-acento min-[900px]:ml-2 min-[900px]:min-h-11 min-[900px]:flex-row min-[900px]:gap-2 min-[900px]:rounded-xl min-[900px]:bg-acento min-[900px]:px-4 min-[900px]:text-lg min-[900px]:font-bold min-[900px]:text-sobre-acento min-[900px]:aria-[current=page]:text-sobre-acento';

export default function AppShell() {
  const wide = useWide();

  const summaryLink = (
    <NavLink key="resumen" to="/" end className={link}>
      <ChartColumn aria-hidden="true" />
      Resumen
    </NavLink>
  );
  const registerLink = (
    <NavLink key="registrar" to="/registrar" className={register}>
      <span className="-mt-[min(2rem,9vw)] grid size-[min(3.5rem,15vw)] place-items-center rounded-2xl border-4 border-barra bg-acento text-sobre-acento min-[900px]:mt-0 min-[900px]:size-auto min-[900px]:border-0">
        <Plus aria-hidden="true" strokeWidth={3} />
      </span>
      Registrar
    </NavLink>
  );
  const historyLink = (
    <NavLink key="historial" to="/historial" className={link}>
      <Route aria-hidden="true" />
      Historial
    </NavLink>
  );
  const settingsLink = (
    <NavLink
      key="ajustes"
      to="/ajustes"
      aria-label="Ajustes"
      className="btn-icono aria-[current=page]:text-acento"
    >
      <Settings aria-hidden="true" />
    </NavLink>
  );

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-linea bg-barra">
        <div className="mx-auto flex h-16 w-full max-w-[1080px] items-center gap-2 px-4 min-[1440px]:max-w-[1240px]">
          <Brand className="mr-auto text-[min(1.25rem,6vw)] whitespace-nowrap" />
          <nav
            aria-label="Principal"
            className="fixed inset-x-0 bottom-0 grid grid-cols-3 items-end border-t border-linea bg-barra pb-[env(safe-area-inset-bottom)] min-[900px]:static min-[900px]:flex min-[900px]:items-center min-[900px]:border-0 min-[900px]:p-0"
          >
            {wide
              ? [summaryLink, historyLink, registerLink, settingsLink]
              : [summaryLink, registerLink, historyLink]}
          </nav>
          {!wide && settingsLink}
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1080px] px-4 pt-4 pb-28 min-[900px]:pt-6 min-[900px]:pb-10 min-[1440px]:max-w-[1240px]">
        <SessionNotice />
        <StatusBanners />
        <Outlet />
      </main>
    </div>
  );
}
