import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import App from '../../src/app/App.jsx';
import { fakeRepository } from './fakeRepository.js';

test('con sesión muestra el nombre de la aplicación y su estado', () => {
  render(<App repository={fakeRepository('con-sesion')} />);
  expect(screen.getByRole('heading', { level: 1, name: 'Fuel Tracker' })).toBeInTheDocument();
  expect(screen.getByText('Control de combustible. En construcción.')).toBeInTheDocument();
});
