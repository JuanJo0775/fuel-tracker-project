import { describe, expect, test } from 'vitest';
import { createTankingRepository } from '../../../src/infrastructure/supabase/tankingRepository.js';

const row = (n) => ({
  id: `id-${n}`,
  date: '2026-01-01',
  odometer: n,
  amount: 150000.5,
  created_at: '2026-01-01T00:00:00Z',
});
const value = { id: 'id-1', date: '2026-01-01', odometer: 1, amountCents: 15000050 };

// Cliente falso: cada cadena de consulta se resuelve con lo que devuelva `answer`.
function fakeClient(answer) {
  const calls = [];
  const client = {
    from() {
      const call = [];
      calls.push(call);
      const query = new Proxy(
        {},
        {
          get(_, name) {
            if (name === 'then') {
              return (done, fail) =>
                Promise.resolve()
                  .then(() => answer(call))
                  .then(done, fail);
            }
            return (...args) => {
              call.push([name, ...args]);
              return query;
            };
          },
        },
      );
      return query;
    },
  };
  return { client, calls };
}
const repo = (answer) => createTankingRepository(fakeClient(answer).client);

describe('repositorio de tanqueos', () => {
  test('lee todas las páginas y convierte las filas', async () => {
    const rows = Array.from({ length: 2500 }, (_, n) => row(n));
    const { client, calls } = fakeClient((call) => {
      const [, from, to] = call.find(([name]) => name === 'range');
      return { data: rows.slice(from, to + 1), error: null, status: 200 };
    });
    const list = await createTankingRepository(client).list();
    expect(list).toHaveLength(2500);
    expect(calls).toHaveLength(3);
    expect(list[1]).toEqual({
      id: 'id-1',
      date: '2026-01-01',
      odometer: 1,
      amountCents: 15000050,
      createdAt: '2026-01-01T00:00:00Z',
    });
  });

  test('inserta a nombre del usuario indicado', async () => {
    const { client, calls } = fakeClient(() => ({ data: [row(1)], error: null, status: 201 }));
    const saved = await createTankingRepository(client).insert(value, 'u1');
    expect(calls[0][0]).toEqual([
      'insert',
      { id: 'id-1', date: '2026-01-01', odometer: 1, amount: 150000.5, user_id: 'u1' },
    ]);
    expect(saved.createdAt).toBe('2026-01-01T00:00:00Z');
  });

  test.each([
    [{ code: '23505' }, 409, 'duplicado'],
    [{ code: '23514' }, 400, 'rechazado'],
    [{ code: '22003' }, 400, 'rechazado'],
    [{ code: '42501' }, 403, 'sesion'],
    [{ code: 'PGRST301' }, 401, 'sesion'],
    [{ message: 'TypeError: Failed to fetch' }, 0, 'conexion'],
    [{ message: 'lento' }, 429, 'conexion'],
    [{ message: 'caído' }, 503, 'conexion'],
    [{ code: 'PGRST100' }, 400, 'desconocido'],
  ])('traduce %o con estado %i como %s', async (error, status, code) => {
    await expect(repo(() => ({ error, status })).insert(value, 'u1')).rejects.toMatchObject({
      code,
    });
  });

  test('una excepción es un fallo de conexión', async () => {
    const failing = repo(() => {
      throw new TypeError('Failed to fetch');
    });
    await expect(failing.list()).rejects.toMatchObject({ code: 'conexion' });
  });

  test.each(['update', 'remove'])('%s sin filas afectadas es un rechazo', async (operation) => {
    const empty = repo(() => ({ data: [], error: null, status: 200 }));
    await expect(empty[operation]('id-1', value)).rejects.toMatchObject({ code: 'rechazado' });
  });
});

describe('importación', () => {
  test('inserta todas las filas en una sola petición', async () => {
    const { client, calls } = fakeClient(() => ({ data: [row(1), row(2)], error: null }));
    await createTankingRepository(client).insertMany([value, { ...value, id: 'id-2' }], 'u1');
    expect(calls).toHaveLength(1);
    expect(calls[0][0][1]).toHaveLength(2);
    expect(calls[0][0][1][1]).toMatchObject({ id: 'id-2', user_id: 'u1' });
  });
});
