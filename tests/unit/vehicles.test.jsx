import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import App from '../../src/app/App.jsx';
import { chooseOption } from './choose.js';
import { tanking } from './domain/tanking.js';
import { fakeRepository } from './fakeRepository.js';
import { car, fail, fakeTankings } from './fakeTankings.js';

const moto = car({
  id: 'moto',
  type: 'moto',
  name: 'Moto',
  plate: 'XYZ12D',
  createdAt: '2026-02-01',
});
const rows = [
  tanking('2026-01-02', 40730, { vehicleId: 'carro' }),
  tanking('2026-01-03', 5100, { vehicleId: 'moto' }),
];

const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name) => act(async () => fireEvent.click(screen.getByRole('button', { name })));
const go = (hash) =>
  act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

async function open(path, vehicles = [car(), moto], list = rows) {
  window.history.replaceState(null, '', `/#${path}`);
  const tankings = fakeTankings(list, vehicles);
  await act(async () => {
    render(<App repository={fakeRepository('con-sesion')} createTankings={tankings} />);
  });
  return tankings;
}

beforeEach(() => localStorage.clear());

describe('varios vehículos', () => {
  test('con uno solo se entra directo, sin selector', async () => {
    await open('/registrar', [car()]);
    expect(screen.getByRole('heading', { name: 'Registrar tanqueo' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Vehículo' })).not.toBeInTheDocument();
  });

  test('con varios se elige, se recuerda y el registro va a ese', async () => {
    const { repository } = await open('/registrar');
    await click(/Moto/);
    expect(screen.getByText(/Anterior: 5\.100 km/)).toBeInTheDocument();
    type('Kilometraje del odómetro', '5200');
    type('Valor pagado', '30.000');
    await click('Guardar tanqueo');
    expect(repository.insert.mock.calls[0][0]).toMatchObject({ vehicleId: 'moto' });
    expect(localStorage.getItem('fuel-tracker:vehiculo:u1')).toBe('moto');
  });

  test('al cambiar de vehículo el formulario se limpia y el historial es el suyo', async () => {
    await open('/registrar');
    await click(/Carro/);
    type('Kilometraje del odómetro', '41000');
    await chooseOption('Vehículo', /Moto/);
    expect(screen.getByLabelText('Kilometraje del odómetro')).toHaveValue('');
    await go('#/historial');
    expect(screen.getByText('5.100 km')).toBeInTheDocument();
    expect(screen.queryByText('40.730 km')).not.toBeInTheDocument();
  });

  test('sin vehículos pide agregar el primero y valida la placa', async () => {
    const { vehicleRepository } = await open('/', [], []);
    await click('Agregar vehículo');
    expect(screen.getByText('Escribe la placa.')).toBeInTheDocument();
    type('Nombre', 'Mi moto');
    type('Placa', 'abc-12d');
    fireEvent.click(screen.getByRole('radio', { name: 'Moto' }));
    await click('Agregar vehículo');
    expect(vehicleRepository.insert.mock.calls[0][0]).toMatchObject({
      type: 'moto',
      name: 'Mi moto',
      plate: 'ABC12D',
    });
    expect(screen.getByRole('heading', { name: 'Resumen' })).toBeInTheDocument();
  });

  test('una placa repetida se explica', async () => {
    const { vehicleRepository } = await open('/', [], []);
    vehicleRepository.insert.mockRejectedValue(fail('duplicado'));
    type('Nombre', 'Carro');
    type('Placa', 'ABC123');
    await click('Agregar vehículo');
    expect(screen.getByRole('alert')).toHaveTextContent('Ya tienes un vehículo con esa placa.');
  });

  test('archivar el elegido deja el otro y el archivado no admite registros', async () => {
    const { vehicleRepository } = await open('/ajustes/vehiculos');
    await click('Archivar Carro');
    expect(vehicleRepository.update).toHaveBeenCalledWith('carro', {
      archivedAt: expect.any(String),
    });
    expect(screen.getByRole('heading', { name: 'Archivados' })).toBeInTheDocument();
    await go('#/registrar');
    expect(screen.getByText(/Anterior: 5\.100 km/)).toBeInTheDocument();
    await go('#/ajustes/vehiculos');
    await click('Ver historial de Carro');
    expect(screen.getByText('40.730 km')).toBeInTheDocument();
    await go('#/registrar');
    expect(screen.getByText(/está archivado/)).toBeInTheDocument();
    expect(screen.queryByLabelText('Valor pagado')).not.toBeInTheDocument();
  });

  test('si todos están archivados se puede reactivar', async () => {
    await open('/', [car({ archivedAt: '2026-03-01' })]);
    await click('Reactivar Carro');
    expect(screen.getByRole('heading', { name: 'Resumen' })).toBeInTheDocument();
  });

  test('solo se elimina un vehículo sin tanqueos', async () => {
    const { vehicleRepository } = await open('/ajustes/vehiculos', [car(), moto], [rows[0]]);
    expect(screen.queryByRole('button', { name: 'Eliminar Carro' })).not.toBeInTheDocument();
    await click('Eliminar Moto');
    await click('Eliminar');
    expect(vehicleRepository.remove).toHaveBeenCalledWith('moto');
    expect(screen.queryByText('XYZ12D', { exact: false })).not.toBeInTheDocument();
  });

  test('editar un tanqueo permite pasarlo a otro vehículo', async () => {
    localStorage.setItem('fuel-tracker:vehiculo:u1', 'carro');
    const { repository } = await open('/historial');
    await click(/Editar el tanqueo/);
    await chooseOption('Pertenece a', /Moto/);
    await click('Guardar cambios');
    if (screen.queryByRole('button', { name: 'Guardar de todos modos' })) {
      await click('Guardar de todos modos');
    }
    expect(repository.update.mock.calls[0][1]).toMatchObject({ vehicleId: 'moto' });
  });

  test('si no se sabe qué vehículos hay, registrar sigue funcionando', async () => {
    window.history.replaceState(null, '', '/#/registrar');
    const tankings = fakeTankings([], []);
    tankings.vehicleRepository.list.mockRejectedValue(fail('conexion'));
    await act(async () => {
      render(<App repository={fakeRepository('con-sesion')} createTankings={tankings} />);
    });
    type('Kilometraje del odómetro', '100');
    type('Valor pagado', '10.000');
    await click('Guardar tanqueo');
    expect(tankings.repository.insert.mock.calls[0][0].vehicleId).toBeUndefined();
  });
});

describe('cola con varios vehículos', () => {
  const queued = (vehicleId, status = 'pendiente') => ({
    tanking: tanking('2026-03-01', 6000, { id: 'q1', vehicleId }),
    status,
    queuedAt: '2026-03-01T00:00:00Z',
  });

  async function openWithQueue(item, vehicles) {
    window.history.replaceState(null, '', '/#/historial');
    localStorage.setItem('fuel-tracker:vehiculo:u1', 'carro');
    const tankings = fakeTankings(rows, vehicles);
    await tankings.store.putPending('u1', item);
    tankings.repository.insert.mockRejectedValue(fail('conexion'));
    await act(async () => {
      render(<App repository={fakeRepository('con-sesion')} createTankings={tankings} />);
    });
    return tankings;
  }

  test('el aviso cuenta también los de otro vehículo y dice cuál', async () => {
    await openWithQueue(queued('moto'), [car(), moto]);
    expect(screen.getByRole('link', { name: /1 tanqueo por enviar \(Moto\)/ })).toBeInTheDocument();
    expect(screen.queryByText('6.000 km')).not.toBeInTheDocument();
  });

  test('un envío de un vehículo eliminado se ve y se puede reasignar', async () => {
    const tankings = await openWithQueue(queued('borrado', 'atencion'), [car()]);
    expect(screen.getByText('6.000 km')).toBeInTheDocument();
    await click(/Corregir el tanqueo/);
    await click('Guardar cambios');
    // El kilometraje inventado es menor que los del carro: primero avisa.
    await click('Guardar de todos modos');
    expect(tankings.repository.insert.mock.calls.at(-1)[0]).toMatchObject({ vehicleId: 'carro' });
  });
});
