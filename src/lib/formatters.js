import { decimalFromCents } from '../domain/shared/money.js';

const number = (options) => new Intl.NumberFormat('es-CO', { useGrouping: 'always', ...options });
const whole = number({ maximumFractionDigits: 0 });
const exact = number({ maximumFractionDigits: 2 });

export const formatCop = (cents) => `$ ${whole.format(decimalFromCents(cents))}`;
export const formatKm = (km) => `${whole.format(km)} km`;
export const formatDate = (date) => date.split('-').reverse().join('/');
// Texto editable de un importe, sin perder decimales.
export const amountText = (cents) => exact.format(decimalFromCents(cents));
