import { daysBetween, monthOf } from '../shared/dates.js';
import { withIntervals } from './calculations.js';

const sum = (values) => values.reduce((total, value) => total + value, 0);
const average = (total, count) => (count > 0 ? total / count : null);
const roundedAverage = (total, count) => (count > 0 ? Math.round(total / count) : null);

// Indicadores comunes a un conjunto de tanqueos ya anotados con sus intervalos.
function totals(entries) {
  const valid = entries.filter((entry) => entry.interval === 'valido');
  const distanceKm = valid.length > 0 ? sum(valid.map((entry) => entry.distanceKm)) : null;
  const totalCents = sum(entries.map((entry) => entry.amountCents));
  return {
    count: entries.length,
    totalCents,
    avgPerTankingCents: roundedAverage(totalCents, entries.length),
    distanceKm,
    // Solo los importes de los tanqueos que cierran un intervalo válido: es una estimación.
    costPerKmCents: distanceKm > 0 ? sum(valid.map((e) => e.amountCents)) / distanceKm : null,
  };
}

function groupByMonth(entries) {
  // Sin Map.groupBy: los iPhone con iOS anterior a 17.4 no lo tienen.
  const months = new Map();
  for (const entry of entries) {
    const month = monthOf(entry.date);
    months.set(month, [...(months.get(month) ?? []), entry]);
  }
  return months;
}

function kmPerDay(entries, distanceKm) {
  const valid = entries.filter((entry) => entry.interval === 'valido');
  if (valid.length === 0) return null;
  const days = daysBetween(valid[0].previousDate, valid.at(-1).date);
  return days > 0 ? distanceKm / days : null;
}

export function monthlyStats(list) {
  return [...groupByMonth(withIntervals(list))].map(([month, entries]) => {
    const stats = totals(entries);
    return { month, ...stats, kmPerDay: kmPerDay(entries, stats.distanceKm) };
  });
}

export function summarize(list) {
  const entries = withIntervals(list);
  const months = monthlyStats(list);
  const distances = months.map((m) => m.distanceKm).filter((km) => km !== null);
  const stats = totals(entries);
  return {
    ...stats,
    firstOdometer: entries[0]?.odometer ?? null,
    lastOdometer: entries.at(-1)?.odometer ?? null,
    avgMonthlyCents: roundedAverage(stats.totalCents, months.length),
    avgMonthlyKm: average(sum(distances), distances.length),
  };
}

export function compare(current, previous) {
  if (current == null || previous == null) return { absolute: null, percent: null };
  const absolute = current - previous;
  return { absolute, percent: previous === 0 ? null : (absolute / previous) * 100 };
}
