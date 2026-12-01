import { monthOf } from '../../domain/shared/dates.js';
import { decimalFromCents } from '../../domain/shared/money.js';
import { sortTankings } from '../../domain/tankings/calculations.js';
import { formatDate, monthName } from '../../lib/formatters.js';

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

// Un punto por tanqueo, y un hueco rotulado por cada mes sin ninguno: ahí la línea se corta.
export function amountSeries(history) {
  const dates = [];
  const amounts = [];
  let month = null;
  for (const tanking of sortTankings(history)) {
    const current = monthOf(tanking.date);
    for (let gap = month && nextMonth(month); gap && gap < current; gap = nextMonth(gap)) {
      dates.push(monthName(gap));
      amounts.push(null);
    }
    month = current;
    dates.push(formatDate(tanking.date));
    amounts.push(decimalFromCents(tanking.amountCents));
  }
  return { dates, amounts };
}

const MONTHS_PER_CHART = ['6', '12'];

// Con más meses las barras dejan de leerse: se mira por ventanas de máximo un año.
export function periodOptions(months) {
  if (months.length === 0) return [];
  const years = [...new Set(months.map((m) => m.slice(0, 4)))].reverse();
  return [
    ...MONTHS_PER_CHART.map((n) => ({ value: n, label: `${n} meses más recientes` })),
    ...years.map((year) => ({ value: year, label: `Año ${year}` })),
  ];
}

export function inPeriod(months, period) {
  if (!MONTHS_PER_CHART.includes(period)) return (month) => month.startsWith(period);
  const first = months.slice(-Number(period))[0];
  return (month) => month >= first;
}
