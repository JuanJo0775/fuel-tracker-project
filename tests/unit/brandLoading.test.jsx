import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import App from '../../src/app/App.jsx';
import { colorManifests, iconFiles } from '../../src/features/appearance/icons.js';
import { ACCENTS } from '../../src/features/appearance/preferences.js';
import { fakeRepository } from './fakeRepository.js';
import { fakeTankings } from './fakeTankings.js';

vi.mock('../../src/features/analytics/ChartCanvas.jsx', () => ({ default: () => null }));

const head = () => {
  document.head.innerHTML =
    '<link rel="icon" href="/icon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">';
};
const href = (rel) => document.querySelector(`link[rel="${rel}"]`).getAttribute('href');
const open = (status = 'con-sesion', tankings = fakeTankings()) =>
  act(async () => {
    render(<App repository={fakeRepository(status)} createTankings={tankings} />);
  });

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('fuel-tracker:aviso-cookies', '1');
  head();
});

describe('icono según el color', () => {
  test('el color inicial usa los iconos base', async () => {
    await open();
    expect(href('apple-touch-icon')).toMatch(/\/apple-touch-icon\.png$/);
    expect(href('manifest')).toMatch(/\/manifest\.webmanifest$/);
  });

  test('al elegir un color cambian la pestaña y lo que se instalará', async () => {
    window.history.replaceState(null, '', '/#/ajustes');
    await open();
    await act(async () => fireEvent.click(screen.getByRole('radio', { name: 'Violeta' })));
    expect(href('icon')).toMatch(/icons\/violeta\.svg$/);
    expect(href('apple-touch-icon')).toMatch(/icons\/violeta-180\.png$/);
    expect(href('manifest')).toMatch(/manifest-violeta\.webmanifest$/);
    await act(async () => fireEvent.click(screen.getByRole('radio', { name: 'Azul' })));
    expect(href('manifest')).toMatch(/\/manifest\.webmanifest$/);
  });

  test('hay un manifiesto con sus iconos por cada color', () => {
    const base = { name: 'App', id: '/x/', icons: [] };
    const variants = colorManifests(base);
    expect(variants.map((v) => v.file)).toEqual(
      ACCENTS.slice(1).map((c) => `manifest-${c}.webmanifest`),
    );
    expect(variants[0].manifest).toMatchObject({ name: 'App', id: '/x/' });
    expect(variants[0].manifest.icons.map((i) => i.src)).toEqual([
      iconFiles('turquesa').small,
      iconFiles('turquesa').large,
      iconFiles('turquesa').large,
    ]);
  });
});

describe('cargas', () => {
  test('mientras abre muestra la marca', async () => {
    await open('cargando');
    expect(screen.getByRole('status', { name: 'Cargando Fuel Tracker' })).toBeInTheDocument();
  });

  test.each([
    ['/#/', 'Cargando tu resumen'],
    ['/#/historial', 'Cargando tu historial'],
  ])('en %s muestra un esqueleto y luego el contenido', async (path, name) => {
    window.history.replaceState(null, '', path);
    const tankings = fakeTankings();
    let done;
    tankings.repository.list.mockImplementation(() => new Promise((resolve) => (done = resolve)));
    await open('con-sesion', tankings);
    expect(screen.getByRole('status', { name })).toBeInTheDocument();
    await act(async () => done([]));
    expect(screen.queryByRole('status', { name })).not.toBeInTheDocument();
  });
});
