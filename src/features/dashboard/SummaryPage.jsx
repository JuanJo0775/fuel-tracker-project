import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ChartsSkeleton, SummarySkeleton } from '../../components/ui/Loading.jsx';
import Select from '../../components/ui/Select.jsx';
import { monthOf, previousMonth, todayInBogota } from '../../domain/shared/dates.js';
import { monthlyStats, summarize } from '../../domain/tankings/statistics.js';
import { formatCop, formatKm, monthName } from '../../lib/formatters.js';
import ChartsBoundary from '../analytics/ChartsBoundary.jsx';
import { useTankings } from '../tankings/useTankings.js';
import { HistoryStats, MonthStats } from './Stats.jsx';

// La biblioteca de gráficos se carga aparte para que registrar abra rápido.
const Charts = lazy(() => import('../analytics/Charts.jsx'));

function Section({ id, title, children }) {
  return (
    <section aria-labelledby={id} className="rounded-2xl bg-panel p-4">
      <h2 id={id} className="text-xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Statistics({ history }) {
  const current = monthOf(todayInBogota());
  const [chosen, setSelected] = useState(current);
  const { totals, months } = useMemo(
    () => ({ totals: summarize(history), months: monthlyStats(history) }),
    [history],
  );
  const find = (month) => months.find((stats) => stats.month === month);
  const now = find(current);
  const options = [...new Set([current, ...months.map((m) => m.month)])].sort().reverse();
  // Si el mes elegido se queda sin tanqueos, se vuelve al actual.
  const selected = options.includes(chosen) ? chosen : current;
  const stats = find(selected);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-acento p-4">
        <p className="text-suave">Gasto de {monthName(current).toLowerCase()}, en curso</p>
        <p className={`font-bold ${now ? 'text-[min(3rem,11vw)] whitespace-nowrap' : 'text-2xl'}`}>
          {now ? formatCop(now.totalCents) : 'Sin tanqueos'}
        </p>
        <p className="mt-1 text-acento">
          {now?.distanceKm != null
            ? `${formatKm(now.distanceKm)} recorridos`
            : `Odómetro: ${formatKm(totals.lastOdometer)}`}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 min-[900px]:grid-cols-2">
        <Section id="mensual" title="Análisis mensual">
          <div className="mt-2">
            <Select
              label="Mes a consultar"
              value={selected}
              onChange={setSelected}
              options={options.map((month) => ({
                value: month,
                label: `${monthName(month)}${month === current ? ', en curso' : ''}`,
              }))}
            />
          </div>
          {stats && selected === current && (
            <p className="mt-3 text-sm text-suave">
              El mes en curso todavía no termina: la comparación es con un mes completo.
            </p>
          )}
          {stats ? (
            <MonthStats stats={stats} previous={find(previousMonth(selected))} />
          ) : (
            <p className="mt-3">Sin tanqueos en este mes.</p>
          )}
        </Section>
        <Section id="historico" title="Histórico">
          <HistoryStats stats={totals} />
        </Section>
      </div>
      <ChartsBoundary>
        <Suspense fallback={<ChartsSkeleton />}>
          <Charts history={history} months={months} />
        </Suspense>
      </ChartsBoundary>
    </div>
  );
}

export default function SummaryPage() {
  const { phase, history, pending, stale, service } = useTankings();

  function content() {
    if (history.length > 0) return <Statistics history={history} />;
    if (phase === 'cargando') return <SummarySkeleton />;
    if (phase === 'error') {
      return (
        <div role="alert">
          <p className="mb-3">No se pudo cargar el resumen. Revisa tu conexión.</p>
          <button type="button" className="btn btn-primario" onClick={service.load}>
            Reintentar
          </button>
        </div>
      );
    }
    return (
      <div>
        <p className="mb-3">Aún no hay datos para resumir.</p>
        <Link to="/registrar" className="btn btn-primario">
          Registrar el primero
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Resumen</h1>
      {stale && phase === 'listo' && (
        <p className="mb-3 text-suave">Sin actualizar: los datos pueden estar desactualizados.</p>
      )}
      {pending.length > 0 && (
        <p className="mb-3 text-suave">Lo que está por enviar no cuenta en estas cifras.</p>
      )}
      {content()}
    </div>
  );
}
