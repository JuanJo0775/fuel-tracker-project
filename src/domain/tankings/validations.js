import { isValidDate } from '../shared/dates.js';
import { parseAmount } from '../shared/money.js';

const MIN_DATE = '2000-01-01'; // Antes de esto es un error de tecleo.
// Límite de la columna numeric(12,2).
const MAX_AMOUNT_CENTS = 999_999_999_999;
const WHOLE_NUMBER = /^(\d+|\d{1,3}(\.\d{3})+)$/;

function checkDate(text, today) {
  if (!text) return { error: 'Escribe la fecha del tanqueo.' };
  if (!isValidDate(text)) return { error: 'La fecha no existe. Revísala.' };
  if (text < MIN_DATE) return { error: 'Revisa el año de la fecha.' };
  if (text > today) return { error: 'La fecha no puede ser futura.' };
  return { value: text };
}

function checkOdometer(text) {
  if (!text) return { error: 'Escribe el kilometraje del odómetro.' };
  if (!WHOLE_NUMBER.test(text)) return { error: 'Usa solo números enteros, por ejemplo 29390.' };
  const value = Number(text.replaceAll('.', ''));
  if (!Number.isSafeInteger(value)) {
    return { error: 'El kilometraje es demasiado grande. Revísalo.' };
  }
  return { value };
}

function checkAmount(text) {
  if (!text) return { error: 'Escribe el valor pagado.' };
  const value = parseAmount(text);
  if (value === null) return { error: 'Escribe el valor en pesos, por ejemplo 150.000.' };
  if (value <= 0) return { error: 'El valor debe ser mayor que cero.' };
  if (value > MAX_AMOUNT_CENTS) return { error: 'El valor es demasiado grande. Revísalo.' };
  return { value };
}

export function validateTanking({ date, odometer, amount }, { today }) {
  const results = {
    date: checkDate(date.trim(), today),
    odometer: checkOdometer(odometer.trim()),
    amount: checkAmount(amount.trim()),
  };
  const errors = Object.fromEntries(
    Object.entries(results)
      .filter(([, result]) => result.error)
      .map(([field, result]) => [field, result.error]),
  );
  if (Object.keys(errors).length > 0) return { value: null, errors };
  return {
    value: {
      date: results.date.value,
      odometer: results.odometer.value,
      amountCents: results.amount.value,
    },
    errors,
  };
}
