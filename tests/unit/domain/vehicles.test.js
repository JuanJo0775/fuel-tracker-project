import { describe, expect, test } from 'vitest';
import {
  chooseVehicle,
  normalizePlate,
  validateVehicle,
  vehicleIdOf,
} from '../../../src/domain/vehicles/vehicles.js';

const car = { id: 'a', createdAt: '2026-01-01', archivedAt: null };
const bike = { id: 'b', createdAt: '2026-02-01', archivedAt: null };
const sold = { id: 'c', createdAt: '2025-01-01', archivedAt: '2026-03-01' };
const values = { type: 'moto', name: ' Moto ', plate: 'abc-12d', brand: '', model: '', year: '' };
const check = (changes) => validateVehicle({ ...values, ...changes }, { today: '2026-12-12' });

describe('vehículos', () => {
  test('la placa se normaliza', () => {
    expect(normalizePlate(' abc 12-d ')).toBe('ABC12D');
  });

  test('valida y limpia los datos', () => {
    expect(check().value).toEqual({
      type: 'moto',
      name: 'Moto',
      plate: 'ABC12D',
      brand: null,
      model: null,
      year: null,
    });
    expect(check({ year: '2027' }).value.year).toBe(2027);
  });

  test.each([
    ['name', '  '],
    ['name', 'x'.repeat(41)],
    ['plate', ''],
    ['plate', 'AB1'],
    ['plate', 'ABC*123'],
    ['year', '1899'],
    ['year', '2028'],
    ['year', '20.5'],
  ])('rechaza %s = %s', (field, value) => {
    const result = check({ [field]: value });
    expect(result.value).toBeNull();
    expect(result.errors[field]).toBeTruthy();
  });

  test.each([
    ['uno activo entra directo', [car, sold], {}, 'a'],
    ['varios sin elección previa', [car, bike], {}, null],
    ['recuerda el último', [car, bike], { remembered: 'b' }, 'b'],
    ['no recuerda un archivado', [car, bike, sold], { remembered: 'c' }, null],
    ['se puede consultar un archivado', [car, sold], { viewing: 'c' }, 'c'],
    ['ninguno activo', [sold], {}, null],
  ])('%s', (_, list, options, id) => {
    expect(chooseVehicle(list, options)?.id ?? null).toBe(id);
  });

  test('un tanqueo sin vehículo es del más antiguo', () => {
    expect(vehicleIdOf({}, [car, sold, bike])).toBe('c');
    expect(vehicleIdOf({ vehicleId: 'b' }, [car, bike])).toBe('b');
    expect(vehicleIdOf({}, [])).toBeUndefined();
  });
});
