import { describe, expect, test } from 'vitest';
import { compare, monthlyStats, summarize } from '../../../src/domain/tankings/statistics.js';
import { tanking } from './tanking.js';

const pay = (date, odometer, pesos) => tanking(date, odometer, { amountCents: pesos * 100 });

// Febrero no tiene actividad; el último de marzo es un kilometraje que disminuye.
const history = [
  pay('2026-01-05', 1000, 100000),
  pay('2026-01-25', 1400, 120000),
  pay('2026-03-04', 2000, 90000),
  pay('2026-03-14', 2300, 60000),
  pay('2026-03-20', 100, 50000),
  pay('2026-04-02', 2600, 80000),
];

describe('resumen histórico', () => {
  test('sin registros no inventa indicadores', () => {
    expect(summarize([])).toEqual({
      count: 0,
      totalCents: 0,
      firstOdometer: null,
      lastOdometer: null,
      distanceKm: null,
      avgPerTankingCents: null,
      avgMonthlyCents: null,
      avgMonthlyKm: null,
      costPerKmCents: null,
    });
  });

  test('con un registro no hay distancias ni gasto por km', () => {
    expect(summarize([history[0]])).toMatchObject({
      count: 1,
      totalCents: 10000000,
      firstOdometer: 1000,
      lastOdometer: 1000,
      distanceKm: null,
      avgMonthlyKm: null,
      costPerKmCents: null,
    });
  });

  test('calcula los indicadores con los intervalos válidos', () => {
    // Intervalos válidos: 400, 600, 300 y 2.500 km (del registro erróneo al siguiente).
    expect(summarize(history)).toEqual({
      count: 6,
      totalCents: 50000000,
      firstOdometer: 1000,
      lastOdometer: 2600,
      distanceKm: 3800,
      avgPerTankingCents: 8333333,
      avgMonthlyCents: 16666667,
      avgMonthlyKm: 3800 / 3,
      costPerKmCents: 35000000 / 3800,
    });
  });

  test('sin kilómetros recorridos no divide entre cero', () => {
    const still = [pay('2026-01-01', 50, 1000), pay('2026-01-02', 50, 1000)];
    expect(summarize(still)).toMatchObject({ distanceKm: 0, costPerKmCents: null });
    expect(monthlyStats(still)[0]).toMatchObject({ distanceKm: 0, costPerKmCents: null });
  });
});

describe('análisis mensual', () => {
  test('solo incluye meses con tanqueos y asigna el intervalo al mes que lo cierra', () => {
    expect(monthlyStats(history)).toEqual([
      {
        month: '2026-01',
        count: 2,
        totalCents: 22000000,
        avgPerTankingCents: 11000000,
        distanceKm: 400,
        costPerKmCents: 30000,
        kmPerDay: 20,
      },
      {
        month: '2026-03',
        count: 3,
        totalCents: 20000000,
        avgPerTankingCents: 6666667,
        distanceKm: 900,
        costPerKmCents: 15000000 / 900,
        // Del 25 de enero, que abre el primer intervalo, al 14 de marzo.
        kmPerDay: 900 / 48,
      },
      {
        month: '2026-04',
        count: 1,
        totalCents: 8000000,
        avgPerTankingCents: 8000000,
        distanceKm: 2500,
        costPerKmCents: 3200,
        kmPerDay: 2500 / 13,
      },
    ]);
  });

  test('un mes sin intervalos válidos o sin días no muestra cifras', () => {
    expect(monthlyStats([history[0]])[0]).toMatchObject({
      distanceKm: null,
      costPerKmCents: null,
      kmPerDay: null,
    });
    const sameDay = [pay('2026-01-01', 10, 1000), pay('2026-01-01', 90, 1000)];
    expect(monthlyStats(sameDay)[0]).toMatchObject({ distanceKm: 80, kmPerDay: null });
  });
});

describe('comparación', () => {
  test('da la variación absoluta y porcentual', () => {
    expect(compare(120, 100)).toEqual({ absolute: 20, percent: 20 });
    expect(compare(80, 100)).toEqual({ absolute: -20, percent: -20 });
  });

  test('no calcula porcentaje sobre cero ni compara datos ausentes', () => {
    expect(compare(50, 0)).toEqual({ absolute: 50, percent: null });
    expect(compare(null, 100)).toEqual({ absolute: null, percent: null });
    expect(compare(100, undefined)).toEqual({ absolute: null, percent: null });
  });
});
