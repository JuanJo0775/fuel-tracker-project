// El dominio trabaja en centavos enteros para no acumular errores de coma flotante.
// Solo se admite '.' como separador de miles y ',' como decimal; lo demás es ambiguo.
const AMOUNT = /^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/;

export function parseAmount(text) {
  const value = text.trim();
  if (!AMOUNT.test(value)) return null;
  return centsFromDecimal(value.replaceAll('.', '').replace(',', '.'));
}

export const centsFromDecimal = (value) => Math.round(Number(value) * 100);

export const decimalFromCents = (cents) => cents / 100;
