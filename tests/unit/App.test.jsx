import { act, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import App from '../../src/app/App.jsx';
import { fakeRepository } from './fakeRepository.js';
import { fakeTankings } from './fakeTankings.js';

test('con sesión muestra el resumen y la navegación', async () => {
  await act(async () => {
    render(<App repository={fakeRepository('con-sesion')} createTankings={fakeTankings()} />);
  });
  expect(screen.getByRole('heading', { level: 1, name: 'Resumen' })).toBeInTheDocument();
  for (const name of ['Resumen', 'Registrar', 'Historial']) {
    expect(screen.getByRole('link', { name })).toBeInTheDocument();
  }
  expect(screen.getByRole('link', { name: 'Resumen' })).toHaveAttribute('aria-current', 'page');
});
