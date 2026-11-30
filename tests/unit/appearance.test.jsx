import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import AppearancePanel from '../../src/features/appearance/AppearancePanel.jsx';
import AppearanceProvider from '../../src/features/appearance/AppearanceProvider.jsx';
import { readPreferences, savePreferences } from '../../src/features/appearance/preferences.js';

const memory = (value) => {
  let stored = value ?? null;
  return { getItem: () => stored, setItem: (_, next) => (stored = next) };
};
const broken = {
  getItem: () => {
    throw new Error('bloqueado');
  },
  setItem: () => {
    throw new Error('bloqueado');
  },
};
const root = document.documentElement;

describe('preferencias de apariencia', () => {
  test('empieza en azul y automático', () => {
    expect(readPreferences(memory())).toEqual({ color: 'azul', mode: 'auto' });
  });

  test.each(['no es json', '{"color":"amarillo","mode":"neón"}', 'null'])(
    'ignora lo guardado si es inválido: %s',
    (value) => {
      expect(readPreferences(memory(value))).toEqual({ color: 'azul', mode: 'auto' });
    },
  );

  test('un almacenamiento bloqueado no rompe nada', () => {
    expect(readPreferences(broken)).toEqual({ color: 'azul', mode: 'auto' });
    expect(() => savePreferences(broken, { color: 'verde', mode: 'claro' })).not.toThrow();
  });
});

describe('panel de apariencia', () => {
  beforeEach(() => {
    delete root.dataset.color;
    delete root.dataset.modo;
  });

  test('aplica y recuerda el color y el modo', () => {
    const storage = memory();
    render(
      <AppearanceProvider storage={storage}>
        <AppearancePanel />
      </AppearanceProvider>,
    );
    expect(root.dataset.color).toBe('azul');
    act(() => {
      fireEvent.click(screen.getByRole('radio', { name: 'Violeta' }));
      fireEvent.click(screen.getByRole('radio', { name: 'Claro' }));
    });
    expect(root.dataset).toMatchObject({ color: 'violeta', modo: 'claro' });
    expect(readPreferences(storage)).toEqual({ color: 'violeta', mode: 'claro' });
  });
});
