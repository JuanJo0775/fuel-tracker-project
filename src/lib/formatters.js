import { decimalFromCents } from '../domain/shared/money.js';

const number = (options) => new Intl.NumberFormat('es-CO', { useGrouping: 'always', ...options });
const whole = number({ maximumFractionDigits: 0 });
const exact = number({ maximumFractionDigits: 2 });

export const formatCop = (cents) => `$ ${whole.format(decimalFromCents(cents))}`;
export const formatKm = (km) => `${whole.format(km)} km`;
export const formatDate = (date) => date.split('-').reverse().join('/');
// Texto editable de un importe, sin perder decimales.
export const amountText = (cents) => exact.format(decimalFromCents(cents));

export const formatNumber = (value, decimals) =>
  number({ maximumFractionDigits: decimals }).format(value);

export function monthName(month, style = 'long') {
  const name = new Intl.DateTimeFormat('es-CO', { month: style, timeZone: 'UTC' })
    .format(new Date(`${month}-01T00:00:00Z`))
    .replace('.', '');
  const year = style === 'short' ? month.slice(2, 4) : month.slice(0, 4);
  return `${name[0].toUpperCase()}${name.slice(1)} ${year}`;
}

export const orNone = (value, format) => (value === null ? 'Sin datos' : format(value));
