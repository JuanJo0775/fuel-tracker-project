import { Monogram } from '../brand/Brand.jsx';

export function LoadingScreen() {
  return (
    <div
      role="status"
      aria-label="Cargando Fuel Tracker"
      className="flex min-h-dvh flex-col items-center justify-center gap-4"
    >
      <Monogram className="size-24 animate-pulse" />
      <p className="text-suave">Cargando…</p>
    </div>
  );
}

const block = 'animate-pulse rounded-2xl bg-panel';

// Siluetas con la forma de lo que viene, para que la pantalla no salte al llegar los datos.
export function SummarySkeleton({ label = 'Cargando tu resumen' }) {
  return (
    <div role="status" aria-label={label} className="space-y-4">
      <div className={`${block} h-32`} />
      <div className="grid grid-cols-1 gap-4 min-[900px]:grid-cols-2">
        <div className={`${block} h-72`} />
        <div className={`${block} h-72`} />
      </div>
    </div>
  );
}

export function ChartsSkeleton() {
  return <div role="status" aria-label="Cargando gráficos" className={`${block} h-64`} />;
}

export function HistorySkeleton() {
  return (
    <div role="status" aria-label="Cargando tu historial" className="space-y-5">
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row} className="flex animate-pulse items-start gap-3">
          <div className="mt-1 size-4 shrink-0 rounded-full border-[3px] border-linea" />
          <div className="flex-1 space-y-2">
            <div className="flex justify-between gap-4">
              <div className="h-6 w-2/5 rounded bg-panel" />
              <div className="h-6 w-1/4 rounded bg-panel" />
            </div>
            <div className="h-4 w-1/3 rounded bg-panel" />
          </div>
        </div>
      ))}
    </div>
  );
}
