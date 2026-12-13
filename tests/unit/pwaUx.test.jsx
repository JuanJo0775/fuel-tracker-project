import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import App from '../../src/app/App.jsx';
import { installPrompt } from '../../src/features/pwa/installPrompt.js';
import { tanking } from './domain/tanking.js';
import { fakeRepository } from './fakeRepository.js';
import { fail, fakeTankings } from './fakeTankings.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Version/18.0 Safari/604.1';
const click = (name) => act(async () => fireEvent.click(screen.getByRole('button', { name })));
const wait = (ms) => act(async () => vi.advanceTimersByTimeAsync(ms));
const card = () => screen.queryByRole('complementary', { name: 'Instalar la app' });
const cookies = () => screen.queryByRole('complementary', { name: 'Aviso de cookies' });
const offer = () => {
  const event = new Event('beforeinstallprompt');
  event.prompt = vi.fn(async () => {});
  act(() => window.dispatchEvent(event));
  return event;
};
const installed = () =>
  vi.stubGlobal('matchMedia', (query) => ({
    matches: query.includes('standalone'),
    addEventListener() {},
    removeEventListener() {},
  }));

async function open({ path = '/#/', status = 'con-sesion', tankings = fakeTankings() } = {}) {
  window.history.replaceState(null, '', path);
  let view;
  await act(async () => {
    view = render(<App repository={fakeRepository(status)} createTankings={tankings} />);
  });
  return view;
}

beforeEach(() => {
  localStorage.clear();
  installPrompt.clear();
  vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('aviso de cookies', () => {
  test('aparece la primera vez y no vuelve tras «Entendido»', async () => {
    const view = await open({ status: 'sin-sesion' });
    expect(cookies()).toHaveTextContent('sin publicidad ni seguimiento');
    await click('Entendido');
    expect(cookies()).not.toBeInTheDocument();
    view.unmount();
    await open();
    expect(cookies()).not.toBeInTheDocument();
  });

  test('enlaza a la privacidad, visible sin sesión', async () => {
    await open({ status: 'sin-sesion' });
    await act(async () => fireEvent.click(screen.getByRole('link', { name: 'Más información' })));
    expect(screen.getByRole('heading', { level: 1, name: 'Privacidad' })).toBeInTheDocument();
  });
});

describe('sugerencia de instalación', () => {
  const ready = async (path) => {
    localStorage.setItem('fuel-tracker:aviso-cookies', '1');
    await open({ path });
    return offer();
  };

  test('espera unos segundos y al aviso de cookies', async () => {
    await open();
    offer();
    await wait(7000);
    expect(card()).not.toBeInTheDocument();
    await click('Entendido');
    expect(card()).toBeInTheDocument();
  });

  test('instala con el diálogo del navegador', async () => {
    const event = await ready();
    expect(card()).not.toBeInTheDocument();
    await wait(6000);
    await click('Instalar Fuel Tracker');
    expect(event.prompt).toHaveBeenCalled();
    expect(card()).not.toBeInTheDocument();
  });

  test('no interrumpe al registrar', async () => {
    await ready('/#/registrar');
    await wait(7000);
    expect(card()).not.toBeInTheDocument();
  });

  test.each(['boton', 'escape'])('«Ahora no» (%s) la oculta 14 días', async (way) => {
    await ready();
    await wait(6000);
    if (way === 'boton') await click('Ahora no');
    else await act(async () => fireEvent.keyDown(window, { key: 'Escape' }));
    expect(card()).not.toBeInTheDocument();
    const hiddenAt = Number(localStorage.getItem('fuel-tracker:instalar-oculto'));
    expect(Date.now() - hiddenAt).toBeLessThan(1000);
  });

  test('vuelve pasados los 14 días', async () => {
    localStorage.setItem('fuel-tracker:instalar-oculto', String(Date.now() - 15 * 86_400_000));
    await ready();
    await wait(6000);
    expect(card()).toBeInTheDocument();
  });

  test('en iPhone muestra los pasos', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    localStorage.setItem('fuel-tracker:aviso-cookies', '1');
    await open();
    await wait(6000);
    await click('Cómo instalar');
    expect(card()).toHaveTextContent('Añadir a pantalla de inicio');
  });

  test('instalada no la sugiere', async () => {
    installed();
    await ready();
    await wait(7000);
    expect(card()).not.toBeInTheDocument();
  });
});

describe('ajustes y avisos', () => {
  test('ordena las secciones', async () => {
    await open({ path: '/#/ajustes' });
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Vehículos',
      'Apariencia',
      'La app',
      'Privacidad',
      'Cuenta',
    ]);
    expect(screen.getByRole('link', { name: 'Cambiar contraseña' })).toBeInTheDocument();
    expect(screen.getByText('Opciones avanzadas')).toBeInTheDocument();
  });

  test('la guía muestra primero este dispositivo al desinstalar', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    await open({ path: '/#/ajustes/app' });
    const tabs = within(screen.getByRole('group', { name: 'Elige tu dispositivo' }));
    expect(tabs.getByRole('button', { name: /iPhone o iPad \(este\)/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await act(async () => fireEvent.click(tabs.getByRole('button', { name: 'Android' })));
    expect(screen.getByText(/Mantén presionado el icono/)).toBeInTheDocument();
  });

  test('ya instalada lo dice y no ofrece instalar', async () => {
    installed();
    await open({ path: '/#/ajustes/app' });
    expect(screen.getByText(/Estás usando la app instalada/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Instalar' })).not.toBeInTheDocument();
  });

  test('avisa sin conexión y de los pendientes', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const tankings = fakeTankings();
    tankings.repository.insert.mockRejectedValue(fail('conexion'));
    await tankings.store.putPending('u1', {
      tanking: tanking('2026-02-10', 41250),
      status: 'pendiente',
      queuedAt: '1',
    });
    await open({ tankings });
    expect(screen.getByText(/Sin conexión: te mostramos lo último/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '1 tanqueo por enviar' })).toBeInTheDocument();
  });
});

describe('aviso de cookies sin almacenamiento', () => {
  test('con el almacenamiento bloqueado se puede cerrar igual', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    await open();
    await click('Entendido');
    expect(cookies()).not.toBeInTheDocument();
  });
});

describe('navegación', () => {
  const wide = () =>
    vi.stubGlobal('matchMedia', (query) => ({
      matches: query.includes('900px'),
      addEventListener() {},
      removeEventListener() {},
    }));
  const names = () =>
    within(screen.getByRole('navigation', { name: 'Principal' }))
      .getAllByRole('link')
      .map((link) => link.getAttribute('aria-label') ?? link.textContent);

  test('en el celular el botón de registrar va en el centro', async () => {
    await open();
    expect(names()).toEqual(['Resumen', 'Registrar', 'Historial']);
    expect(screen.getByRole('link', { name: 'Ajustes' })).toBeInTheDocument();
  });

  test('en computador el orden del teclado es el que se ve', async () => {
    wide();
    await open();
    expect(names()).toEqual(['Resumen', 'Historial', 'Registrar', 'Ajustes']);
  });

  test('desde «Cambiar contraseña» se puede volver', async () => {
    await open({ path: '/#/ajustes' });
    await act(async () =>
      fireEvent.click(screen.getByRole('link', { name: 'Cambiar contraseña' })),
    );
    await click('Volver');
    await wait(50);
    expect(screen.getByRole('heading', { level: 1, name: 'Ajustes' })).toBeInTheDocument();
  });
});
