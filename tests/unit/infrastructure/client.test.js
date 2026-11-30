import { afterEach, describe, expect, test, vi } from 'vitest';
import { fetchWithTimeout } from '../../../src/infrastructure/supabase/client.js';

afterEach(() => vi.unstubAllGlobals());

describe('peticiones a Supabase', () => {
  test('se cancelan si no responden a tiempo', async () => {
    vi.stubGlobal(
      'fetch',
      (_, { signal }) =>
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason))),
    );
    await expect(fetchWithTimeout(10)('https://demo.test')).rejects.toThrow();
  });
});
