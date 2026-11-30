import { describe, expect, test } from 'vitest';
import {
  consistencyWarnings,
  sortTankings,
  withIntervals,
} from '../../../src/domain/tankings/calculations.js';
import { tanking } from './tanking.js';

const summary = (list) => withIntervals(list).map((t) => [t.interval, t.distanceKm]);

describe('intervalos', () => {
  test('calcula las distancias del ejemplo del documento, aunque lleguen desordenados', () => {
    const list = [
      tanking('2026-01-20', 20570),
      tanking('2026-01-01', 20000),
      tanking('2026-01-10', 20250),
    ];
    expect(summary(list)).toEqual([
      ['primero', null],
      ['valido', 250],
      ['valido', 320],
    ]);
    expect(list[0].date).toBe('2026-01-20');
  });

  test('admite un historial vacío o de un registro', () => {
    expect(withIntervals([])).toEqual([]);
    expect(summary([tanking('2026-01-01', 100)])).toEqual([['primero', null]]);
  });

  test('excluye la disminución y también el intervalo siguiente', () => {
    const list = [
      tanking('2026-01-01', 20000),
      tanking('2026-01-05', 2050),
      tanking('2026-01-09', 20400),
    ];
    const result = withIntervals(list);
    expect(summary(list)).toEqual([
      ['primero', null],
      ['invalido', null],
      ['excluido', null],
    ]);
    expect(result[2].bigJump).toBe(true);
    expect(result[2].previousDate).toBe('2026-01-05');
  });

  test('un kilometraje mal digitado no infla los kilómetros posteriores', () => {
    const list = [
      tanking('2026-01-01', 29390),
      tanking('2026-01-05', 29039),
      tanking('2026-01-09', 29700),
      tanking('2026-01-12', 29900),
    ];
    expect(summary(list)).toEqual([
      ['primero', null],
      ['invalido', null],
      ['excluido', null],
      ['valido', 200],
    ]);
  });

  test('el mismo kilometraje es un intervalo válido de 0 km', () => {
    expect(summary([tanking('2026-01-01', 100), tanking('2026-01-02', 100)])[1]).toEqual([
      'valido',
      0,
    ]);
  });

  test('marca solo los saltos de más de 2.000 km', () => {
    const jump = (km) =>
      withIntervals([tanking('2026-01-01', 0), tanking('2026-01-02', km)])[1].bigJump;
    expect(jump(2000)).toBe(false);
    expect(jump(2001)).toBe(true);
  });

  test('ordena la misma fecha por kilometraje y creación, y la señala', () => {
    const late = tanking('2026-01-02', 300, { id: 'late', createdAt: '2026-01-02T20:00:00Z' });
    const early = tanking('2026-01-02', 300, { id: 'early', createdAt: '2026-01-02T08:00:00Z' });
    const low = tanking('2026-01-02', 200, { id: 'low' });
    const other = tanking('2026-01-03', 400);
    expect(sortTankings([late, other, early, low]).map((t) => t.id)).toEqual([
      'low',
      'early',
      'late',
      other.id,
    ]);
    expect(withIntervals([low, early, other]).map((t) => t.sameDate)).toEqual([true, true, false]);
  });
});

describe('avisos antes de guardar', () => {
  const others = [tanking('2026-01-01', 1000), tanking('2026-01-20', 1500)];
  const warn = (date, odometer) => consistencyWarnings({ date, odometer }, others);

  test('no avisa si encaja entre sus vecinos', () => {
    expect(warn('2026-01-10', 1200)).toEqual([]);
    expect(consistencyWarnings({ date: '2026-01-10', odometer: 5 }, [])).toEqual([]);
  });

  test('avisa si es menor que el anterior o mayor que el siguiente', () => {
    expect(warn('2026-01-10', 900)).toEqual(['menor-que-anterior']);
    expect(warn('2026-01-10', 1600)).toEqual(['mayor-que-siguiente']);
  });

  test('avisa de un salto grande con cualquiera de los vecinos', () => {
    expect(warn('2026-01-30', 4000)).toEqual(['salto-grande']);
    expect(warn('2026-01-10', 9000)).toEqual(['mayor-que-siguiente', 'salto-grande']);
  });

  test('un registro sin fecha de creación se considera el último', () => {
    const same = [tanking('2026-01-01', 1000)];
    const candidate = { date: '2026-01-01', odometer: 1000, createdAt: undefined };
    expect(consistencyWarnings(candidate, same)).toEqual([]);
  });

  test('al editar no se compara consigo mismo', () => {
    const edited = { ...others[1], odometer: 1700 };
    expect(consistencyWarnings(edited, others)).toEqual([]);
  });
});
