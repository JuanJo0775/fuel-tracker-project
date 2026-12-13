// @vitest-environment node
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { beforeAll, describe, expect, test } from 'vitest';
import { createTankingRepository } from '../../src/infrastructure/supabase/tankingRepository.js';

const url = process.env.SUPABASE_TEST_URL;
const anonKey = process.env.SUPABASE_TEST_ANON_KEY;
const serviceKey = process.env.SUPABASE_TEST_SERVICE_KEY;
const configured = Boolean(url && anonKey && serviceKey);

if (process.env.CI && !configured) {
  throw new Error('Faltan las variables SUPABASE_TEST_* en CI.');
}
// Estas pruebas crean usuarios y borran filas: solo contra un Supabase local.
if (configured && !['127.0.0.1', 'localhost'].includes(new URL(url).hostname)) {
  throw new Error('Las pruebas de integración solo corren contra un Supabase local.');
}

const newClient = (key) => createClient(url, key, { auth: { persistSession: false } });

async function createUser(admin) {
  const email = `${randomUUID()}@example.test`;
  const password = randomUUID();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  const client = newClient(anonKey);
  const login = await client.auth.signInWithPassword({ email, password });
  if (login.error) throw login.error;
  return { id: data.user.id, client };
}

const row = (overrides = {}) => ({
  date: '2026-01-15',
  odometer: 1000,
  amount: 50000,
  ...overrides,
});

describe.skipIf(!configured)('seguridad de tankings', () => {
  let a;
  let b;
  let anon;
  const id = randomUUID();
  const readAsA = () => a.client.from('tankings').select('user_id, odometer').eq('id', id);

  beforeAll(async () => {
    const admin = newClient(serviceKey);
    a = await createUser(admin);
    b = await createUser(admin);
    anon = newClient(anonKey);
  });

  test('A inserta y lee su registro', async () => {
    const { error } = await a.client.from('tankings').insert(row({ id }));
    expect(error).toBeNull();
    expect((await readAsA()).data).toEqual([{ user_id: a.id, odometer: 1000 }]);
  });

  test('B no ve el registro de A', async () => {
    const { data, error } = await b.client.from('tankings').select('id');
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  test('B no puede insertar a nombre de A', async () => {
    const { error } = await b.client.from('tankings').insert(row({ user_id: a.id }));
    expect(error?.code).toBe('42501');
  });

  test('B no puede modificar ni borrar el registro de A', async () => {
    const update = await b.client.from('tankings').update({ odometer: 1 }).eq('id', id).select();
    const remove = await b.client.from('tankings').delete().eq('id', id).select();
    expect(update.data).toEqual([]);
    expect(remove.data).toEqual([]);
    expect((await readAsA()).data).toEqual([{ user_id: a.id, odometer: 1000 }]);
  });

  test('A no puede reasignar su registro a B', async () => {
    const { error } = await a.client.from('tankings').update({ user_id: b.id }).eq('id', id);
    expect(error?.code).toBe('42501');
  });

  test.each([
    ['consultar', () => anon.from('tankings').select('id')],
    ['insertar', () => anon.from('tankings').insert(row({ user_id: a.id }))],
    ['modificar', () => anon.from('tankings').update({ odometer: 1 }).eq('id', id)],
    ['borrar', () => anon.from('tankings').delete().eq('id', id)],
  ])('sin sesión no se puede %s', async (_, operation) => {
    const { error } = await operation();
    expect(error?.code).toBe('42501');
  });

  test('sin sesión se puede llamar a keepalive', async () => {
    const { data, error } = await anon.rpc('keepalive');
    expect(error).toBeNull();
    expect(data).toBe('ok');
  });

  test.each([
    ['kilometraje negativo', { odometer: -1 }],
    ['importe cero', { amount: 0 }],
  ])('la base rechaza %s', async (_, values) => {
    const { error } = await a.client.from('tankings').insert(row(values));
    expect(error?.code).toBe('23514');
  });

  test('el registro público está cerrado', async () => {
    const { error } = await anon.auth.signUp({
      email: `${randomUUID()}@example.test`,
      password: randomUUID(),
    });
    expect(error).not.toBeNull();
  });
});

describe.skipIf(!configured)('repositorio de tanqueos', () => {
  test('escribe, lee y respeta al propietario', async () => {
    const admin = newClient(serviceKey);
    const owner = await createUser(admin);
    const other = await createUser(admin);
    const repository = createTankingRepository(owner.client);
    const value = { id: randomUUID(), date: '2026-02-01', odometer: 10, amountCents: 15000050 };

    await repository.insert(value, owner.id);
    await expect(repository.insert(value, owner.id)).rejects.toMatchObject({ code: 'duplicado' });
    await expect(
      createTankingRepository(other.client).insert({ ...value, id: randomUUID() }, owner.id),
    ).rejects.toMatchObject({ code: 'sesion' });

    await repository.update(value.id, { ...value, odometer: 20 });
    expect(await repository.list()).toMatchObject([{ odometer: 20, amountCents: 15000050 }]);
    await repository.remove(value.id);
    expect(await repository.list()).toEqual([]);

    // Con una fila inválida no entra ninguna.
    const good = { ...value, id: randomUUID() };
    const bad = { ...value, id: randomUUID(), amountCents: 0 };
    await expect(repository.insertMany([good, bad], owner.id)).rejects.toMatchObject({
      code: 'rechazado',
    });
    expect(await repository.list()).toEqual([]);
    expect(await repository.insertMany([good], owner.id)).toHaveLength(1);
  });
});

describe.skipIf(!configured)('vehículos', () => {
  let a;
  let b;
  const car = randomUUID();

  beforeAll(async () => {
    const admin = newClient(serviceKey);
    a = await createUser(admin);
    b = await createUser(admin);
  });

  test('un tanqueo sin vehículo crea uno y lo usa', async () => {
    const { data, error } = await a.client.from('tankings').insert(row()).select('vehicle_id');
    expect(error).toBeNull();
    const vehicles = await a.client.from('vehicles').select('id, name, plate');
    expect(vehicles.data).toEqual([{ id: data[0].vehicle_id, name: 'Mi vehículo', plate: null }]);
  });

  test('cada cuenta ve y cambia solo sus vehículos', async () => {
    const insert = await a.client.from('vehicles').insert({ id: car, name: 'Moto', type: 'moto' });
    expect(insert.error).toBeNull();
    expect((await b.client.from('vehicles').select('id')).data).toEqual([]);
    const update = await b.client.from('vehicles').update({ name: 'x' }).eq('id', car).select();
    const remove = await b.client.from('vehicles').delete().eq('id', car).select();
    expect([update.data, remove.data]).toEqual([[], []]);
  });

  test('no se puede usar el vehículo de otra cuenta', async () => {
    const { error } = await b.client.from('tankings').insert(row({ vehicle_id: car }));
    expect(error?.code).toBe('23503');
  });

  test('no se borra un vehículo con tanqueos; sin ellos sí', async () => {
    const saved = await a.client
      .from('tankings')
      .insert(row({ vehicle_id: car }))
      .select('id');
    expect((await a.client.from('vehicles').delete().eq('id', car)).error?.code).toBe('23503');
    await a.client.from('tankings').delete().eq('id', saved.data[0].id);
    expect((await a.client.from('vehicles').delete().eq('id', car).select()).data).toHaveLength(1);
  });
});
