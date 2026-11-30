import { describe, expect, test } from 'vitest';
import {
  daysBetween,
  isValidDate,
  monthOf,
  previousMonth,
  todayInBogota,
} from '../../../src/domain/shared/dates.js';

describe('fechas', () => {
  test.each([
    ['2026-01-31', true],
    ['2028-02-29', true],
    ['2026-02-29', false],
    ['2026-13-01', false],
    ['31/01/2026', false],
    ['', false],
  ])('%s es válida: %s', (text, valid) => {
    expect(isValidDate(text)).toBe(valid);
  });

  test('«hoy» es el día en Bogotá, no en UTC', () => {
    expect(todayInBogota(new Date('2026-03-01T03:00:00Z'))).toBe('2026-02-28');
    expect(todayInBogota(new Date('2026-03-01T05:00:00Z'))).toBe('2026-03-01');
  });

  test('cuenta días y meses de calendario', () => {
    expect(daysBetween('2026-01-31', '2026-02-02')).toBe(2);
    expect(daysBetween('2026-03-05', '2026-03-05')).toBe(0);
    expect(monthOf('2026-03-05')).toBe('2026-03');
    expect(previousMonth('2026-03')).toBe('2026-02');
    expect(previousMonth('2026-01')).toBe('2025-12');
  });
});
