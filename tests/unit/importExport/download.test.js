import { afterEach, describe, expect, test, vi } from 'vitest';
import { download } from '../../../src/infrastructure/files/csv.js';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('entregar un archivo', () => {
  test('no libera el enlace antes de que el navegador lo use', async () => {
    vi.useFakeTimers();
    const revoke = vi.fn();
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:x', revokeObjectURL: revoke });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      expect(this.isConnected).toBe(true);
    });
    expect(await download('a.csv', 'x', 'text/csv')).toBe('descargado');
    expect(click).toHaveBeenCalled();
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60_000);
    expect(revoke).toHaveBeenCalledWith('blob:x');
  });

  test.each([
    [undefined, 'compartido'],
    [Object.assign(new Error(), { name: 'AbortError' }), 'cancelado'],
  ])('en iPhone usa el menú de compartir (%o)', async (failure, result) => {
    const share = vi.fn(async () => {
      if (failure) throw failure;
    });
    vi.stubGlobal('navigator', { share, canShare: () => true });
    expect(await download('a.csv', 'x', 'text/csv', { share: true })).toBe(result);
    expect(share.mock.calls[0][0].files[0].name).toBe('a.csv');
  });
});
