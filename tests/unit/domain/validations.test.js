import { describe, expect, test } from 'vitest';
import { validateTanking } from '../../../src/domain/tankings/validations.js';

const today = '2026-05-10';
const check = (values) =>
  validateTanking(
    { date: '2026-05-01', odometer: '29390', amount: '150.000', ...values },
    { today },
  );

describe('validación de un tanqueo', () => {
  test('convierte los valores válidos sin alterarlos', () => {
    expect(check({ odometer: '29.390' })).toEqual({
      value: { date: '2026-05-01', odometer: 29390, amountCents: 15000000 },
      errors: {},
    });
    expect(check({ date: today, odometer: '0' }).errors).toEqual({});
  });

  test('exige todos los campos', () => {
    const { value, errors } = check({ date: '', odometer: ' ', amount: '' });
    expect(value).toBeNull();
    expect(errors).toEqual({
      date: 'Escribe la fecha del tanqueo.',
      odometer: 'Escribe el kilometraje del odómetro.',
      amount: 'Escribe el valor pagado.',
    });
  });

  test.each([
    ['date', '2026-02-29', 'La fecha no existe. Revísala.'],
    ['date', '2026-05-11', 'La fecha no puede ser futura.'],
    ['date', '0226-05-01', 'Revisa el año de la fecha.'],
    ['odometer', '-1', 'Usa solo números enteros, por ejemplo 29390.'],
    ['odometer', '12,5', 'Usa solo números enteros, por ejemplo 29390.'],
    ['odometer', 'abc', 'Usa solo números enteros, por ejemplo 29390.'],
    ['odometer', '99999999999999999999', 'El kilometraje es demasiado grande. Revísalo.'],
    ['amount', '0', 'El valor debe ser mayor que cero.'],
    ['amount', '180.5', 'Escribe el valor en pesos, por ejemplo 150.000.'],
    ['amount', '10.000.000.000', 'El valor es demasiado grande. Revísalo.'],
  ])('rechaza %s = %s', (field, text, message) => {
    const { value, errors } = check({ [field]: text });
    expect(value).toBeNull();
    expect(errors).toEqual({ [field]: message });
  });
});
