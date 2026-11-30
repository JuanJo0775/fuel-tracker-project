// Las fechas de tanqueo son días de calendario 'YYYY-MM-DD', no instantes.
export const TIME_ZONE = 'America/Bogota';

const DAY_MS = 86_400_000;
const toUtc = (date) => Date.parse(`${date}T00:00:00Z`);

export function isValidDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const time = toUtc(text);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
}

export function todayInBogota(now = new Date()) {
  // El formato en-CA produce YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(now);
}

export const daysBetween = (from, to) => Math.round((toUtc(to) - toUtc(from)) / DAY_MS);

export const monthOf = (date) => date.slice(0, 7);

export function previousMonth(month) {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 2, 1)).toISOString().slice(0, 7);
}
