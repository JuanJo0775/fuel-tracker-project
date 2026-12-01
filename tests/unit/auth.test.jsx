import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import App from '../../src/app/App.jsx';
import { fakeRepository } from './fakeRepository.js';
import { fakeTankings } from './fakeTankings.js';

const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name) => act(async () => fireEvent.click(screen.getByRole('button', { name })));

async function login() {
  type('Correo', 'a@example.test');
  type('Contraseña', 'secreta-de-prueba');
  await click('Entrar');
}

beforeEach(() => {
  localStorage.setItem('fuel-tracker:aviso-cookies', '1');
  window.history.replaceState(null, '', '/');
});

describe('autenticación', () => {
  test('mientras carga no muestra ni el acceso ni el contenido', () => {
    render(<App createTankings={fakeTankings()} repository={fakeRepository('cargando')} />);
    expect(screen.getByText('Cargando…')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('sin sesión lleva al acceso, sin enlace de registro', () => {
    render(<App createTankings={fakeTankings()} repository={fakeRepository('sin-sesion')} />);
    expect(window.location.hash).toBe('#/entrar');
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.queryByText(/regístr|registrar|crear cuenta/i)).not.toBeInTheDocument();
  });

  test('entra, y al perder la sesión oculta lo privado', async () => {
    const repository = fakeRepository('sin-sesion');
    repository.signIn.mockImplementation(async () => repository.set('con-sesion'));
    render(<App createTankings={fakeTankings()} repository={repository} />);
    await login();
    expect(repository.signIn).toHaveBeenCalledWith('a@example.test', 'secreta-de-prueba');
    expect(screen.getByRole('link', { name: 'Historial' })).toBeInTheDocument();
    await act(async () => repository.set('sin-sesion'));
    expect(screen.queryByRole('link', { name: 'Historial' })).not.toBeInTheDocument();
    expect(window.location.hash).toBe('#/entrar');
  });

  test('valida los campos vacíos sin llamar al servicio', async () => {
    const repository = fakeRepository('sin-sesion');
    render(<App createTankings={fakeTankings()} repository={repository} />);
    await click('Entrar');
    expect(screen.getByText('Escribe tu correo.')).toBeInTheDocument();
    expect(screen.getByText('Escribe tu contraseña.')).toBeInTheDocument();
    expect(repository.signIn).not.toHaveBeenCalled();
  });

  test('no envía dos veces mientras espera', async () => {
    const repository = fakeRepository('sin-sesion');
    repository.signIn.mockImplementation(() => new Promise(() => {}));
    render(<App createTankings={fakeTankings()} repository={repository} />);
    await login();
    expect(screen.getByRole('button', { name: 'Entrando…' })).toBeDisabled();
    expect(repository.signIn).toHaveBeenCalledTimes(1);
  });

  test.each([
    ['credenciales', 'Correo o contraseña incorrectos.'],
    ['conexion', 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.'],
    ['limite', 'Demasiados intentos. Espera unos minutos y vuelve a probar.'],
  ])('explica el error de %s', async (code, message) => {
    const repository = fakeRepository('sin-sesion');
    repository.signIn.mockRejectedValue({ code });
    render(<App createTankings={fakeTankings()} repository={repository} />);
    await login();
    expect(screen.getByRole('alert')).toHaveTextContent(message);
  });

  test('pide la recuperación con la dirección del sitio', async () => {
    const repository = fakeRepository('sin-sesion');
    window.location.hash = '#/recuperar';
    render(<App createTankings={fakeTankings()} repository={repository} />);
    type('Correo', 'a@example.test');
    await click('Enviar enlace');
    expect(repository.requestPasswordReset).toHaveBeenCalledWith(
      'a@example.test',
      new URL(import.meta.env.BASE_URL, window.location.origin).href,
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Si el correo está registrado, recibirás un enlace.',
    );
  });

  test('avisa si el enlace de recuperación no abrió sesión', () => {
    window.history.replaceState(null, '', '/?code=abc');
    render(<App createTankings={fakeTankings()} repository={fakeRepository('sin-sesion')} />);
    expect(screen.getByText(/mismo navegador/)).toBeInTheDocument();
  });

  test('la recuperación obliga a elegir una contraseña válida', async () => {
    const repository = fakeRepository('recuperacion');
    repository.updatePassword.mockImplementation(async () => repository.set('con-sesion'));
    render(<App createTankings={fakeTankings()} repository={repository} />);
    expect(window.location.hash).toBe('#/nueva-clave');
    type('Nueva contraseña', 'corta');
    type('Repite la contraseña', 'corta');
    await click('Guardar contraseña');
    expect(screen.getByText('Usa al menos 8 caracteres.')).toBeInTheDocument();
    type('Nueva contraseña', 'clave-larga-1');
    type('Repite la contraseña', 'clave-larga-2');
    await click('Guardar contraseña');
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument();
    expect(repository.updatePassword).not.toHaveBeenCalled();
    type('Repite la contraseña', 'clave-larga-1');
    await click('Guardar contraseña');
    expect(repository.updatePassword).toHaveBeenCalledWith('clave-larga-1');
    expect(screen.getByRole('status')).toHaveTextContent('Contraseña actualizada.');
  });

  test('muestra el error al cerrar sesión', async () => {
    window.location.hash = '#/ajustes';
    const repository = fakeRepository('con-sesion');
    repository.signOut.mockRejectedValue({ code: 'conexion' });
    render(<App createTankings={fakeTankings()} repository={repository} />);
    await click('Cerrar sesión');
    expect(screen.getByRole('alert')).toHaveTextContent('No hay conexión');
  });
});
