import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import App from '../../../src/app/App.jsx';
import { tanking } from '../domain/tanking.js';
import { chooseOption } from '../choose.js';
import { fakeRepository } from '../fakeRepository.js';
import { fail, fakeTankings } from '../fakeTankings.js';

const files = vi.hoisted(() => ({ download: vi.fn() }));
vi.mock('../../../src/infrastructure/files/csv.js', async (original) => ({
  ...(await original()),
  download: files.download,
}));

const saved = [tanking('2026-03-05', 100, { amountCents: 100000 })];
const CSV = `Fecha;Kilometraje;Valor
05/03/2026;100;1000
06/03/2026;200;2.000
Marzo 30;300;3000
`;
const click = (name) => act(async () => fireEvent.click(screen.getByRole('button', { name })));

async function open(path = '/#/historial/importar', tankings = fakeTankings(saved)) {
  window.history.replaceState(null, '', path);
  await act(async () => {
    render(<App repository={fakeRepository('con-sesion')} createTankings={tankings} />);
  });
  return tankings;
}

async function choose(text) {
  const file = new File([text], 'historial.csv', { type: 'text/csv' });
  await act(async () => {
    fireEvent.change(screen.getByLabelText('Archivo CSV o JSON'), { target: { files: [file] } });
  });
  await act(async () => new Promise((done) => setTimeout(done, 20)));
}

beforeEach(() => localStorage.setItem('fuel-tracker:aviso-cookies', '1'));
afterEach(() => {
  vi.restoreAllMocks();
  files.download.mockClear();
});

describe('importar', () => {
  test('revisa, deja fuera rechazados y duplicados, y pide confirmar', async () => {
    const tankings = await open();
    await choose(CSV);
    expect(screen.getByText('1 listo, 1 posible duplicado, 1 rechazado')).toBeInTheDocument();
    expect(screen.getByText(/Fecha no reconocida/)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Línea 2/ })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Línea 3/ })).toBeChecked();
    expect(tankings.repository.insertMany).not.toHaveBeenCalled();

    await click('Importar 1 tanqueo');
    const [list, userId] = tankings.repository.insertMany.mock.calls[0];
    expect(userId).toBe('u1');
    expect(list).toMatchObject([{ date: '2026-03-06', odometer: 200, amountCents: 200000 }]);
    expect(screen.getByRole('status')).toHaveTextContent('Se importó 1 tanqueo.');
  });

  test('un duplicado se importa solo si se marca', async () => {
    const tankings = await open();
    await choose(CSV);
    await act(async () => fireEvent.click(screen.getByRole('checkbox', { name: /Línea 2/ })));
    await click('Importar 2 tanqueos');
    expect(tankings.repository.insertMany.mock.calls[0][0]).toHaveLength(2);
  });

  test('si faltan columnas pide asignarlas', async () => {
    await open();
    await choose('a;b;c\n06/03/2026;200;2000\n');
    expect(screen.getByText('Elige la columna de cada dato.')).toBeInTheDocument();
    for (const [label, option] of [
      ['Columna de la fecha', 'a'],
      ['Columna del kilometraje', 'b'],
      ['Columna del valor', 'c'],
    ]) {
      await chooseOption(label, option);
    }
    expect(screen.getByRole('button', { name: 'Importar 1 tanqueo' })).toBeEnabled();
  });

  test('un archivo no válido se explica', async () => {
    await open();
    await choose('hola');
    expect(screen.getByRole('alert')).toHaveTextContent('al menos tres columnas');
  });

  test('si se pierde la conexión no anuncia éxito y reintenta exactamente lo mismo', async () => {
    const tankings = await open();
    tankings.repository.insertMany.mockRejectedValueOnce(fail('conexion'));
    await choose(CSV);
    await click('Importar 1 tanqueo');
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo confirmar la importación');
    // Hasta saber qué pasó no se puede cambiar la selección.
    expect(screen.getByRole('checkbox', { name: /Línea 2/ })).toBeDisabled();
    await click('Reintentar la importación');
    const [first, second] = tankings.repository.insertMany.mock.calls;
    expect(second[0]).toEqual(first[0]);
    expect(screen.getByRole('status')).toHaveTextContent('Se importó 1 tanqueo.');
  });

  test('un rechazo del servidor deja claro que no entró nada', async () => {
    const tankings = await open();
    tankings.repository.insertMany.mockRejectedValueOnce(fail('rechazado'));
    await choose(CSV);
    await click('Importar 1 tanqueo');
    expect(screen.getByRole('alert')).toHaveTextContent('No se importó nada');
  });

  test('sin conexión no deja importar', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await open();
    expect(screen.getByText('Para importar necesitas conexión.')).toBeInTheDocument();
    expect(screen.getByLabelText('Archivo CSV o JSON')).toBeDisabled();
  });
});

describe('exportar', () => {
  test('desde el historial descarga CSV y JSON y lo confirma', async () => {
    await open('/#/historial');
    await click('Exportar CSV');
    expect(files.download.mock.calls[0][0]).toMatch(/^fuel-tracker-ABC123-\d{4}-\d\d-\d\d\.csv$/);
    expect(files.download.mock.calls[0][1]).toContain('2026-03-05;100;1000');
    await click('Exportar JSON');
    expect(files.download.mock.calls[1][0]).toMatch(/\.json$/);
    await act(async () => {});
    expect(screen.getByRole('status')).toHaveTextContent('Archivo listo');
    expect(screen.getByRole('link', { name: 'Importar' })).toBeInTheDocument();
  });

  test('sin registros ofrece importar y no exportar', async () => {
    await open('/#/historial', fakeTankings([]));
    expect(screen.getByRole('link', { name: 'Importar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Exportar CSV' })).not.toBeInTheDocument();
  });
});
