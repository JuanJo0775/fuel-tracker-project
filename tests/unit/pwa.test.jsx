import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import UpdatePrompt from '../../src/features/pwa/UpdatePrompt.jsx';

const register =
  (needRefresh, update = vi.fn()) =>
  () => ({
    needRefresh: [needRefresh, vi.fn()],
    updateServiceWorker: update,
  });

describe('versión nueva', () => {
  test('no molesta si no la hay', () => {
    render(<UpdatePrompt useRegister={register(false)} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('avisa y actualiza solo cuando se pide', () => {
    const update = vi.fn();
    render(<UpdatePrompt useRegister={register(true, update)} />);
    expect(screen.getByRole('status')).toHaveTextContent('Hay una versión nueva');
    expect(update).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Actualizar' }));
    expect(update).toHaveBeenCalledWith(true);
  });
});
