import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import App from '../../src/app/App.jsx';
import { tanking } from './domain/tanking.js';
import { fakeRepository } from './fakeRepository.js';
import { fail, fakeTankings } from './fakeTankings.js';

const click = (name) => act(async () => fireEvent.click(screen.getByRole('button', { name })));
const select = (label, value) =>
  act(async () => fireEvent.change(screen.getByLabelText(label), { target: { value } }));

const rows = [
  tanking('2025-12-20', 39000),
  tanking('2026-01-04', 39690),
  tanking('2026-01-11', 39039),
  tanking('2026-01-19', 40320),
  tanking('2026-02-02', 40730),
];

async function open(tankings = fakeTankings(rows), repository = fakeRepository('con-sesion')) {
  await act(async () => {
    render(<App repository={repository} createTankings={tankings} />);
  });
  return { tankings, repository };
}
const entries = () => screen.queryAllByRole('listitem').map((item) => item.textContent);
const online = (value) => vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(value);

beforeEach(() => window.history.replaceState(null, '', '/#/historial'));
afterEach(() => vi.restoreAllMocks());

describe('historial', () => {
  test('lista del más reciente al más antiguo con sus tramos', async () => {
    await open();
    const list = entries();
    expect(list).toHaveLength(5);
    expect(list[0]).toContain('40.730 km');
    expect(list[0]).toContain('410 km');
    expect(list[1]).toContain('Tramo sin contar');
    expect(list[2]).toContain('menor que el anterior');
    expect(list[4]).toContain('39.000 km');
  });

  test('los filtros no cambian las distancias', async () => {
    await open();
    await select('Año', '2026');
    await select('Mes', '01');
    expect(entries()).toHaveLength(3);
    expect(entries()[2]).toContain('690 km');
  });

  test('sin registros invita a registrar', async () => {
    await open(fakeTankings([]));
    expect(screen.getByText('Todavía no hay tanqueos.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Registrar el primero' })).toBeInTheDocument();
  });

  test('sin datos por un error permite reintentar', async () => {
    const tankings = fakeTankings(rows);
    tankings.repository.list.mockRejectedValueOnce(fail('conexion'));
    await open(tankings);
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar');
    await click('Reintentar');
    expect(entries()).toHaveLength(5);
  });

  test('con la copia avisa que puede estar desactualizada', async () => {
    const tankings = fakeTankings();
    await tankings.store.saveHistory('u1', rows);
    tankings.repository.list.mockRejectedValue(fail('conexion'));
    await open(tankings);
    expect(screen.getByText(/pueden estar desactualizados/)).toBeInTheDocument();
    expect(entries()).toHaveLength(5);
  });

  test('borrar pide confirmación y recalcula', async () => {
    const { tankings } = await open();
    await click('Borrar el tanqueo del 11/01/2026');
    expect(tankings.repository.remove).not.toHaveBeenCalled();
    const dialog = screen.getByRole('dialog');
    await act(async () => fireEvent.click(within(dialog).getByRole('button', { name: 'Borrar' })));
    expect(entries()).toHaveLength(4);
    expect(entries()[1]).toContain('630 km');
    expect(screen.queryByText(/Tramo sin contar/)).not.toBeInTheDocument();
  });

  test('editar reutiliza el formulario y guarda', async () => {
    const { tankings } = await open();
    await click('Editar el tanqueo del 11/01/2026');
    const dialog = screen.getByRole('dialog');
    const field = within(dialog).getByLabelText('Kilometraje del odómetro');
    expect(field).toHaveValue('39039');
    fireEvent.change(field, { target: { value: '39900' } });
    await click('Guardar cambios');
    expect(tankings.repository.update).toHaveBeenCalledWith(rows[2].id, {
      date: '2026-01-11',
      odometer: 39900,
      amountCents: 10000000,
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('sin conexión no deja editar ni borrar, y lo explica', async () => {
    online(false);
    await open();
    expect(screen.getByText(/necesitas conexión/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Borrar el tanqueo del 11/01/2026' })).toBeDisabled();
  });

  test('los pendientes se ven aparte de los cálculos y se pueden descartar', async () => {
    const tankings = fakeTankings(rows);
    tankings.repository.insert.mockRejectedValue(fail('conexion'));
    await tankings.store.putPending('u1', {
      tanking: tanking('2026-02-10', 41250),
      status: 'pendiente',
      queuedAt: '1',
    });
    await open(tankings);
    expect(entries()[0]).toContain('Por enviar');
    expect(entries()[0]).toContain('520 km');
    expect(screen.getByText(/no cuentan en los cálculos/)).toBeInTheDocument();
    await click('Descartar el tanqueo del 10/02/2026');
    await act(async () =>
      fireEvent.click(
        within(screen.getByRole('dialog')).getByRole('button', { name: 'Descartar' }),
      ),
    );
    expect(entries()).toHaveLength(5);
  });
});

describe('cerrar sesión', () => {
  test('con pendientes avisa y solo borra al confirmar', async () => {
    window.history.replaceState(null, '', '/#/ajustes');
    const tankings = fakeTankings(rows);
    tankings.repository.insert.mockRejectedValue(fail('conexion'));
    await tankings.store.putPending('u1', {
      tanking: tanking('2026-02-10', 41250),
      status: 'pendiente',
      queuedAt: '1',
    });
    const { repository } = await open(tankings);
    await click('Cerrar sesión');
    expect(screen.getByRole('dialog')).toHaveTextContent('1 sin enviar');
    expect(repository.signOut).not.toHaveBeenCalled();
    await click('Cerrar y descartar');
    expect(repository.signOut).toHaveBeenCalled();
    expect(await tankings.store.readHistory('u1')).toBeNull();
    expect(await tankings.store.listPending('u1')).toEqual([]);
  });
});

describe('sesión que hay que renovar', () => {
  test('pide volver a entrar sin descartar lo pendiente', async () => {
    const tankings = fakeTankings(rows);
    tankings.repository.insert.mockRejectedValue(fail('sesion'));
    await tankings.store.putPending('u1', {
      tanking: tanking('2026-02-10', 41250),
      status: 'pendiente',
      queuedAt: '1',
    });
    const { repository } = await open(tankings);
    await click('Volver a entrar');
    expect(repository.signOut).toHaveBeenCalled();
    expect(await tankings.store.listPending('u1')).toHaveLength(1);
  });
});
