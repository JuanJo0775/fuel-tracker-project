import { decimalFromCents } from '../../domain/shared/money.js';

function nextMonth(month) {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number, 1)).toISOString().slice(0, 7);
}

// Todos los meses entre el primero y el último. Sin actividad es null: un hueco, no un cero.
export function monthSeries(stats) {
  const byMonth = new Map(stats.map((s) => [s.month, s]));
  const months = [];
  for (let m = stats[0]?.month; m && m <= stats.at(-1).month; m = nextMonth(m)) months.push(m);
  return {
    months,
    spend: months.map((m) => (byMonth.has(m) ? decimalFromCents(byMonth.get(m).totalCents) : null)),
    km: months.map((m) => byMonth.get(m)?.distanceKm ?? null),
  };
}
