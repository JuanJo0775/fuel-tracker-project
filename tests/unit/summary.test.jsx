import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import App from '../../src/app/App.jsx';
import {
  amountSeries,
  inPeriod,
  monthSeries,
  periodOptions,
} from '../../src/features/analytics/series.js';
import { monthlyStats } from '../../src/domain/tankings/statistics.js';
import { todayInBogota } from '../../src/domain/shared/dates.js';
import { tanking } from './domain/tanking.js';
import { chooseOption } from './choose.js';
import { fakeRepository } from './fakeRepository.js';
import { fail, fakeTankings } from './fakeTankings.js';

// jsdom no dibuja: se comprueban los datos que recibe cada gráfico.
const chart = vi.hoisted(() => ({ broken: false }));
vi.mock('../../src/features/analytics/ChartCanvas.jsx', () => ({
  default: ({ label, labels }) => {
    if (chart.broken) throw new Error('no cargó el gráfico');
    return <div role="img" aria-label={label} data-labels={labels.join('|')} />;
  },
}));

const pay = (date, odometer, pesos) => tanking(date, odometer, { amountCents: pesos * 100 });
const rows = [
  pay('2026-01-05', 1000, 100000),
  pay('2026-01-25', 1400, 120000),
  pay('2026-03-04', 2000, 90000),
  pay('2026-04-02', 2300, 135000),
];

async function open(list = rows, tankings = fakeTankings(list)) {
  await act(async () => {
    render(<App repository={fakeRepository('con-sesion')} createTankings={tankings} />);
  });
  await screen.findByRole('heading', { level: 1, name: 'Resumen' });
  return tankings;
}
const stat = (region, name) =>
  within(screen.getByRole('region', { name: region })).getByText(name).nextElementSibling
    .textContent;
const pick = (month) => chooseOption('Mes a consultar', month);

beforeEach(() => window.history.replaceState(null, '', '/#/'));

describe('series de los gráficos', () => {
  test('los meses sin actividad quedan vacíos, no en cero', () => {
    expect(monthSeries(monthlyStats(rows))).toEqual({
      months: ['2026-01', '2026-02', '2026-03', '2026-04'],
      spend: [220000, null, 90000, 135000],
      km: [400, null, 600, 300],
    });
    expect(monthSeries([])).toEqual({ months: [], spend: [], km: [] });
  });
});

describe('resumen', () => {
  test('muestra los indicadores históricos', async () => {
    await open();
    expect(stat('Histórico', 'Gasto total')).toBe('$ 445.000');
    expect(stat('Histórico', 'Tanqueos')).toBe('4');
    expect(stat('Histórico', 'Kilometraje inicial')).toBe('1.000 km');
    expect(stat('Histórico', 'Kilometraje actual')).toBe('2.300 km');
    expect(stat('Histórico', 'Kilómetros recorridos')).toBe('1.300 km');
    expect(stat('Histórico', 'Gasto por km, estimado')).toBe('$ 265');
  });

  test('consulta un mes y lo compara con el anterior', async () => {
    await open();
    await pick('Abril 2026');
    expect(stat('Análisis mensual', 'Gasto')).toContain('$ 135.000');
    expect(stat('Análisis mensual', 'Gasto')).toContain('+$ 45.000 (+50 %)');
    expect(stat('Análisis mensual', 'Kilómetros')).toContain('−300 km (−50 %)');
  });

  test('sin datos del mes anterior no inventa comparaciones', async () => {
    await open();
    await pick('Marzo 2026');
    expect(stat('Análisis mensual', 'Gasto')).toContain('Sin datos del mes anterior');
  });

  test('el mes actual sin tanqueos lo dice, sin ceros inventados', async () => {
    await open();
    expect(screen.getByRole('combobox', { name: 'Mes a consultar' })).toHaveTextContent('en curso');
    expect(screen.getByText('Sin tanqueos en este mes.')).toBeInTheDocument();
  });

  test('sin información suficiente muestra que no hay dato', async () => {
    await open([rows[0]]);
    expect(stat('Histórico', 'Kilómetros recorridos')).toBe('Sin datos');
    expect(stat('Histórico', 'Gasto por km, estimado')).toBe('Sin datos');
  });

  test('dibuja los tres gráficos y ofrece la tabla', async () => {
    await open();
    for (const name of ['Gasto por mes', 'Kilómetros por mes', 'Valor de cada tanqueo']) {
      expect(await screen.findByRole('img', { name })).toBeInTheDocument();
    }
    await act(async () => fireEvent.click(screen.getByText('Ver los datos en tabla')));
    expect(
      screen.getByRole('row', { name: /Febrero 2026 Sin datos Sin datos/ }),
    ).toBeInTheDocument();
  });

  test('sin registros invita a registrar', async () => {
    await open([]);
    expect(screen.getByRole('link', { name: 'Registrar el primero' })).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  test('mientras no hay datos por un error permite reintentar', async () => {
    const tankings = fakeTankings(rows);
    tankings.repository.list.mockRejectedValueOnce(fail('conexion'));
    await open(rows, tankings);
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Reintentar' })));
    expect(stat('Histórico', 'Tanqueos')).toBe('4');
  });
});

describe('ajustes', () => {
  test('reúne apariencia y cierre de sesión, fuera del resumen', async () => {
    await open();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).not.toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole('link', { name: 'Ajustes' })));
    expect(screen.getByRole('radio', { name: 'Violeta' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument();
  });
});

describe('cifras que no engañan', () => {
  test('la línea se corta en los meses sin tanqueos', () => {
    expect(amountSeries(rows)).toEqual({
      dates: ['05/01/2026', '25/01/2026', 'Febrero 2026', '04/03/2026', '02/04/2026'],
      amounts: [100000, 120000, null, 90000, 135000],
    });
    expect(amountSeries([])).toEqual({ dates: [], amounts: [] });
  });

  test('avisa que el mes en curso está incompleto', async () => {
    await open([pay(todayInBogota(), 5000, 1000)]);
    expect(screen.getByText(/mes en curso todavía no termina/i)).toBeInTheDocument();
  });

  test('sin cambios lo dice con palabras', async () => {
    await open([pay('2026-03-04', 10, 1000), pay('2026-04-02', 20, 1000)]);
    await pick('Abril 2026');
    expect(stat('Análisis mensual', 'Tanqueos')).toContain('Igual que el mes anterior');
  });

  test('si los gráficos no cargan, las cifras siguen visibles', async () => {
    chart.broken = true;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await open();
    expect(await screen.findByText('No se pudieron cargar los gráficos.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Recargar' })).toBeInTheDocument();
    expect(stat('Histórico', 'Gasto total')).toBe('$ 445.000');
    chart.broken = false;
  });
});

describe('gráficas con mucho historial', () => {
  // Dos tanqueos al mes durante 2025 y 2026.
  const long = Array.from({ length: 48 }, (_, n) => {
    const month = String((Math.floor(n / 2) % 12) + 1).padStart(2, '0');
    const year = n < 24 ? 2025 : 2026;
    return pay(`${year}-${month}-${n % 2 ? '20' : '05'}`, 1000 + n * 100, 1000);
  });
  const months = monthSeries(monthlyStats(long)).months;
  const points = (name) => screen.getByRole('img', { name }).dataset.labels.split('|');

  test('ofrece periodos que nunca pasan de doce meses', () => {
    expect(periodOptions(months).map((o) => o.value)).toEqual(['6', '12', '2026', '2025']);
    for (const { value } of periodOptions(months)) {
      expect(months.filter(inPeriod(months, value)).length).toBeLessThanOrEqual(12);
    }
    expect(months.filter(inPeriod(months, '6'))).toEqual(months.slice(-6));
    expect(months.filter(inPeriod(months, '2025'))).toEqual(months.slice(0, 12));
    expect(periodOptions([])).toEqual([]);
  });

  test('muestra los seis meses más recientes y deja cambiar de periodo', async () => {
    await open(long);
    await screen.findByRole('img', { name: 'Gasto por mes' });
    expect(points('Gasto por mes')).toHaveLength(6);
    expect(points('Kilómetros por mes')).toHaveLength(6);
    expect(points('Valor de cada tanqueo')).toHaveLength(12);
    await chooseOption('Periodo de las gráficas', 'Año 2025');
    expect(points('Gasto por mes')).toHaveLength(12);
    expect(points('Valor de cada tanqueo')[0]).toBe('05/01/2025');
  });

  test('la tabla sigue teniendo todo el historial', async () => {
    await open(long);
    await screen.findByRole('img', { name: 'Gasto por mes' });
    await act(async () => fireEvent.click(screen.getByText('Ver los datos en tabla')));
    expect(screen.getAllByRole('row')).toHaveLength(25);
  });
});
