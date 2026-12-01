import { ArrowDown, ArrowUp } from 'lucide-react';
import { compare } from '../../domain/tankings/statistics.js';
import { formatCop, formatKm, formatNumber, orNone } from '../../lib/formatters.js';

export function List({ children }) {
  return <dl className="divide-y divide-linea">{children}</dl>;
}

export function Stat({ name, value, children }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 py-2.5">
      <dt className="text-suave">{name}</dt>
      <dd className="ml-auto text-right">
        <span className="text-xl font-bold whitespace-nowrap">{value}</span>
        {children}
      </dd>
    </div>
  );
}

// Sin color de bueno o malo: gastar o recorrer más no es una cosa ni la otra.
function Change({ current, previous, format }) {
  const { absolute, percent } = compare(current, previous);
  if (absolute === null) {
    return <span className="block text-sm text-suave">Sin datos del mes anterior</span>;
  }
  if (absolute === 0) {
    return <span className="block text-sm text-suave">Igual que el mes anterior</span>;
  }
  const sign = absolute > 0 ? '+' : '−';
  const Icon = absolute < 0 ? ArrowDown : ArrowUp;
  const share = percent === null ? '' : ` (${sign}${formatNumber(Math.abs(percent), 0)} %)`;
  return (
    <span className="flex items-center justify-end gap-1 text-sm text-suave">
      <Icon aria-hidden="true" size={14} />
      {sign}
      {format(Math.abs(absolute))}
      {share}
    </span>
  );
}

const count = (value) => formatNumber(value, 0);

export function MonthStats({ stats, previous }) {
  const compared = (name, key, format) => (
    <Stat name={name} value={orNone(stats[key], format)}>
      {stats[key] !== null && (
        <Change current={stats[key]} previous={previous?.[key] ?? null} format={format} />
      )}
    </Stat>
  );
  return (
    <List>
      {compared('Gasto', 'totalCents', formatCop)}
      {compared('Tanqueos', 'count', count)}
      {compared('Promedio por tanqueo', 'avgPerTankingCents', formatCop)}
      {compared('Kilómetros', 'distanceKm', formatKm)}
      {compared('Gasto por km, estimado', 'costPerKmCents', formatCop)}
      <Stat
        name="Kilómetros por día"
        value={orNone(stats.kmPerDay, (km) => `${formatNumber(km, 1)} km`)}
      />
    </List>
  );
}

export function HistoryStats({ stats }) {
  const rows = [
    ['Gasto total', stats.totalCents, formatCop],
    ['Tanqueos', stats.count, count],
    ['Kilometraje actual', stats.lastOdometer, formatKm],
    ['Kilometraje inicial', stats.firstOdometer, formatKm],
    ['Kilómetros recorridos', stats.distanceKm, formatKm],
    ['Promedio por tanqueo', stats.avgPerTankingCents, formatCop],
    ['Gasto mensual promedio', stats.avgMonthlyCents, formatCop],
    ['Kilómetros al mes, promedio', stats.avgMonthlyKm, (km) => formatKm(Math.round(km))],
    ['Gasto por km, estimado', stats.costPerKmCents, formatCop],
  ];
  return (
    <List>
      {rows.map(([name, value, format]) => (
        <Stat key={name} name={name} value={orNone(value, format)} />
      ))}
    </List>
  );
}
