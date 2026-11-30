import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import App from '../../src/app/App.jsx';
import { todayInBogota } from '../../src/domain/shared/dates.js';
import { tanking } from './domain/tanking.js';
import { fakeRepository } from './fakeRepository.js';
import { fail, fakeTankings } from './fakeTankings.js';

const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name) => act(async () => fireEvent.click(screen.getByRole('button', { name })));
const odometer = () => screen.getByLabelText('Kilometraje del odómetro');

async function open(rows = [tanking('2026-01-02', 40730)]) {
  const tankings = fakeTankings(rows);
  await act(async () => {
    render(<App repository={fakeRepository('con-sesion')} createTankings={tankings} />);
  });
  return tankings;
}

beforeEach(() => window.history.replaceState(null, '', '/#/registrar'));

describe('registrar un tanqueo', () => {
  test('propone la fecha de hoy y muestra los errores junto a cada campo', async () => {
    const { repository } = await open();
    expect(screen.getByLabelText('Fecha')).toHaveValue(todayInBogota());
    await click('Guardar tanqueo');
    expect(screen.getByText('Escribe el kilometraje del odómetro.')).toBeInTheDocument();
    expect(screen.getByText('Escribe el valor pagado.')).toBeInTheDocument();
    expect(repository.insert).not.toHaveBeenCalled();
  });

  test('el odómetro admite solo números y muestra el tramo en vivo', async () => {
    await open();
    type('Kilometraje del odómetro', '41.250a');
    expect(odometer()).toHaveValue('41250');
    expect(screen.getByTestId('rodillos')).toHaveTextContent('041250');
    expect(screen.getByText('520 km')).toBeInTheDocument();
  });

  test('guarda, confirma y deja el formulario limpio', async () => {
    const { repository } = await open();
    type('Kilometraje del odómetro', '41250');
    type('Valor pagado', '120.000');
    await click('Guardar tanqueo');
    expect(repository.insert.mock.calls[0][0]).toMatchObject({
      odometer: 41250,
      amountCents: 12000000,
      date: todayInBogota(),
    });
    expect(screen.getByRole('status')).toHaveTextContent('Tanqueo guardado.');
    expect(odometer()).toHaveValue('');
  });

  test.each([
    ['40000', 'Es menor que el kilometraje anterior.'],
    ['49000', 'Hay un salto de más de 2.000 km con un registro vecino.'],
  ])('avisa antes de guardar %s y deja continuar', async (km, warning) => {
    const { repository } = await open();
    type('Kilometraje del odómetro', km);
    type('Valor pagado', '1000');
    await click('Guardar tanqueo');
    expect(screen.getByRole('alert')).toHaveTextContent(warning);
    expect(repository.insert).not.toHaveBeenCalled();
    await click('Guardar de todos modos');
    expect(repository.insert).toHaveBeenCalledTimes(1);
  });

  test('sin conexión lo anuncia como por enviar', async () => {
    const { repository } = await open();
    repository.insert.mockRejectedValue(fail('conexion'));
    type('Kilometraje del odómetro', '41000');
    type('Valor pagado', '1000');
    await click('Guardar tanqueo');
    expect(screen.getByRole('status')).toHaveTextContent('Está por enviar');
  });

  test('si el servidor lo rechaza no anuncia éxito', async () => {
    const { repository } = await open();
    repository.insert.mockRejectedValue(fail('rechazado'));
    type('Kilometraje del odómetro', '41000');
    type('Valor pagado', '1000');
    await click('Guardar tanqueo');
    expect(screen.getByRole('alert')).toHaveTextContent('no aceptó');
    expect(screen.queryByText('Tanqueo guardado.')).not.toBeInTheDocument();
  });

  test('si no se puede guardar conserva lo escrito y lo explica', async () => {
    const tankings = await open();
    tankings.store.putPending = async () => {
      throw new Error('lleno');
    };
    type('Kilometraje del odómetro', '41000');
    type('Valor pagado', '1000');
    await click('Guardar tanqueo');
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo guardar');
    expect(odometer()).toHaveValue('41000');
  });

  test('mientras guarda no se puede limpiar', async () => {
    const { repository } = await open();
    repository.insert.mockImplementation(() => new Promise(() => {}));
    type('Kilometraje del odómetro', '41000');
    type('Valor pagado', '1000');
    await click('Guardar tanqueo');
    expect(screen.getByRole('button', { name: 'Limpiar' })).toBeDisabled();
  });

  test('un doble toque guarda una sola vez y se puede limpiar', async () => {
    const { repository } = await open();
    type('Kilometraje del odómetro', '41000');
    type('Valor pagado', '1000');
    await act(async () => {
      const button = screen.getByRole('button', { name: 'Guardar tanqueo' });
      fireEvent.click(button);
      fireEvent.click(button);
    });
    expect(repository.insert).toHaveBeenCalledTimes(1);
    type('Valor pagado', '5');
    await click('Limpiar');
    expect(screen.getByLabelText('Valor pagado')).toHaveValue('');
  });
});
