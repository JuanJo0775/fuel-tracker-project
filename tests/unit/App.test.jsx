import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import App from '../../src/app/App.jsx';

test('muestra el nombre de la aplicación y su estado', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: 'Fuel Tracker' })).toBeInTheDocument();
  expect(screen.getByText('Control de combustible. En construcción.')).toBeInTheDocument();
});
