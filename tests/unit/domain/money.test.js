import { describe, expect, test } from 'vitest';
import {
  centsFromDecimal,
  decimalFromCents,
  parseAmount,
} from '../../../src/domain/shared/money.js';

describe('dinero', () => {
  test.each([
    ['150000', 15000000],
    ['150.000', 15000000],
    ['150.000,50', 15000050],
    [' 1.500.000 ', 150000000],
    ['0', 0],
  ])('lee %j como %i centavos', (text, cents) => {
    expect(parseAmount(text)).toBe(cents);
  });

  test.each(['180.5', '1,000.00', '15.00.000', 'abc', '', '-5', '1,234'])(
    'rechaza %j por ambiguo o inválido',
    (text) => {
      expect(parseAmount(text)).toBeNull();
    },
  );

  test('convierte sin errores de coma flotante', () => {
    expect(centsFromDecimal(0.1 + 0.2)).toBe(30);
    expect(centsFromDecimal('150000.50')).toBe(15000050);
    expect(decimalFromCents(15000050)).toBe(150000.5);
  });
});
