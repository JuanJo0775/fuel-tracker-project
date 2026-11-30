import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import InstallPanel from '../../src/features/pwa/InstallPanel.jsx';
import UpdatePrompt from '../../src/features/pwa/UpdatePrompt.jsx';

afterEach(() => vi.restoreAllMocks());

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

describe('instalar la app', () => {
  test('ofrece instalar cuando el navegador lo permite', async () => {
    render(<InstallPanel />);
    const event = new Event('beforeinstallprompt');
    event.prompt = vi.fn(async () => {});
    act(() => window.dispatchEvent(event));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Instalar' })));
    expect(event.prompt).toHaveBeenCalled();
  });

  test('en iPhone explica cómo hacerlo', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone)');
    render(<InstallPanel />);
    expect(screen.getByText(/Añadir a pantalla de inicio/)).toBeInTheDocument();
  });
});
