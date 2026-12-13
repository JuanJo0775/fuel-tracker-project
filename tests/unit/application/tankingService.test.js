import 'fake-indexeddb/auto';
import { describe, expect, test, vi } from 'vitest';
import { createTankingService } from '../../../src/application/tankings/tankingService.js';
import { createLocalStore } from '../../../src/infrastructure/local/localStore.js';

const fail = (code) => Object.assign(new Error(code), { code });
const value = (id, odometer = 100) => ({ id, date: '2026-01-01', odometer, amountCents: 1000 });

function fakeRepository() {
  const rows = [];
  return {
    rows,
    list: vi.fn(async () => [...rows]),
    insert: vi.fn(async (tanking) => {
      const saved = { ...tanking, createdAt: 'servidor' };
      rows.push(saved);
      return saved;
    }),
    insertMany: vi.fn(async (list) => {
      rows.push(...list);
      return list;
    }),
    update: vi.fn(async (id, values) => ({ id, ...values, createdAt: 'servidor' })),
    remove: vi.fn(async () => {}),
  };
}

let database = 0;
function setup({
  userId = 'u1',
  name = `db-${++database}`,
  repository = fakeRepository(),
  waitMs,
} = {}) {
  let tick = 0;
  const store = createLocalStore(name);
  const service = createTankingService({
    repository,
    store,
    userId,
    waitMs,
    now: () => `2026-01-01T00:00:0${tick++}Z`,
  });
  let state;
  service.subscribe((next) => (state = next));
  return { service, repository, store, name, state: () => state };
}
const ids = (list) => list.map((item) => item.id ?? item.tanking.id);

describe('registrar y sincronizar', () => {
  test('envía, actualiza el historial y guarda la copia', async () => {
    const t = setup();
    await t.service.load();
    expect(await t.service.register(value('a'))).toBe('enviado');
    expect(ids(t.state().history)).toEqual(['a']);
    expect(t.state().pending).toEqual([]);
    expect(ids(await t.store.readHistory('u1'))).toEqual(['a']);
  });

  test('sin red queda pendiente, sobrevive a recargar y se envía después', async () => {
    const t = setup();
    t.repository.insert.mockRejectedValueOnce(fail('conexion'));
    expect(await t.service.register(value('a'))).toBe('pendiente');
    const reloaded = setup({ name: t.name, repository: t.repository });
    await reloaded.service.load();
    await reloaded.service.sync();
    expect(ids(t.repository.rows)).toEqual(['a']);
    expect(reloaded.state().pending).toEqual([]);
  });

  test('un id repetido cuenta como enviado', async () => {
    const t = setup();
    t.repository.insert.mockRejectedValueOnce(fail('duplicado'));
    expect(await t.service.register(value('a'))).toBe('enviado');
    expect(ids(t.state().history)).toEqual(['a']);
  });

  test('un rechazo pide atención con motivo y no bloquea a los demás', async () => {
    const t = setup();
    t.repository.insert.mockRejectedValueOnce(fail('rechazado'));
    expect(await t.service.register(value('a'))).toBe('atencion');
    expect(await t.service.register(value('b'))).toBe('enviado');
    expect(t.state().pending).toMatchObject([{ status: 'atencion', reason: 'rechazado' }]);
  });

  test('un fallo de conexión detiene la cola y conserva el orden', async () => {
    const t = setup();
    t.repository.insert.mockRejectedValue(fail('conexion'));
    await t.service.register(value('b'));
    await t.service.register(value('a'));
    t.repository.insert.mockClear();
    await t.service.sync();
    expect(t.repository.insert).toHaveBeenCalledTimes(1);
    expect(t.repository.insert.mock.calls[0][0].id).toBe('b');
    expect(ids(t.state().pending)).toEqual(['b', 'a']);
  });

  test('sin sesión válida se pausa y no pierde nada', async () => {
    const t = setup();
    t.repository.insert.mockRejectedValue(fail('sesion'));
    expect(await t.service.register(value('a'))).toBe('pendiente');
    expect(t.state()).toMatchObject({ needsSession: true });
    expect(t.state().pending).toHaveLength(1);
  });

  test('dos sincronizaciones a la vez envían una sola vez', async () => {
    const t = setup();
    t.repository.insert.mockRejectedValueOnce(fail('conexion'));
    await t.service.register(value('a'));
    t.repository.insert.mockClear();
    await Promise.all([t.service.sync(), t.service.sync()]);
    expect(t.repository.insert).toHaveBeenCalledTimes(1);
  });

  test('otro usuario no ve ni envía los pendientes', async () => {
    const t = setup();
    t.repository.insert.mockRejectedValueOnce(fail('conexion'));
    await t.service.register(value('a'));
    const other = setup({ userId: 'u2', name: t.name });
    await other.service.load();
    await other.service.sync();
    expect(other.state().pending).toEqual([]);
    expect(other.repository.insert).not.toHaveBeenCalled();
  });

  test('no permite tocar un pendiente mientras se envía', async () => {
    const t = setup();
    let release;
    t.repository.insert.mockImplementationOnce(
      (tanking) => new Promise((resolve) => (release = () => resolve(tanking))),
    );
    const sending = t.service.register(value('a'));
    await vi.waitFor(() => expect(release).toBeDefined());
    await expect(t.service.discard('a')).rejects.toMatchObject({ code: 'enviando' });
    release();
    expect(await sending).toBe('enviado');
  });

  test('corrige o descarta un pendiente', async () => {
    const t = setup();
    t.repository.insert.mockRejectedValue(fail('rechazado'));
    await t.service.register(value('a'));
    await t.service.register(value('b'));
    t.repository.insert.mockImplementation(async (tanking) => tanking);
    await t.service.correct('a', { date: '2026-01-02', odometer: 5, amountCents: 7 });
    expect(t.state().history).toMatchObject([{ id: 'a', odometer: 5 }]);
    await t.service.discard('b');
    expect(t.state().pending).toEqual([]);
  });
});

describe('cargar, editar y borrar', () => {
  test('sin red usa la copia y avisa que puede estar desactualizada', async () => {
    const t = setup();
    await t.service.register(value('a'));
    t.repository.list.mockRejectedValue(fail('conexion'));
    const reloaded = setup({ name: t.name, repository: t.repository });
    await reloaded.service.load();
    expect(reloaded.state()).toMatchObject({ phase: 'listo', stale: true });
    expect(ids(reloaded.state().history)).toEqual(['a']);
  });

  test('sin red ni copia informa el error, y aun así permite registrar', async () => {
    const t = setup();
    t.repository.list.mockRejectedValue(fail('conexion'));
    t.repository.insert.mockRejectedValue(fail('conexion'));
    await t.service.load();
    expect(t.state().phase).toBe('error');
    expect(await t.service.register(value('a'))).toBe('pendiente');
  });

  test('editar y borrar actualizan historial y copia', async () => {
    const t = setup();
    await t.service.register(value('a'));
    await t.service.update('a', { date: '2026-01-01', odometer: 200, amountCents: 1000 });
    expect(t.state().history[0].odometer).toBe(200);
    await t.service.remove('a');
    expect(t.state().history).toEqual([]);
    expect(await t.store.readHistory('u1')).toEqual([]);
  });

  test('si editar falla no cambia nada', async () => {
    const t = setup();
    await t.service.register(value('a'));
    t.repository.update.mockRejectedValue(fail('conexion'));
    await expect(t.service.update('a', value('a', 999))).rejects.toMatchObject({
      code: 'conexion',
    });
    expect(t.state().history[0].odometer).toBe(100);
  });

  test('al salir borra los datos del usuario y deja de enviar', async () => {
    const t = setup();
    await t.service.register(value('a'));
    t.repository.insert.mockRejectedValueOnce(fail('conexion'));
    await t.service.register(value('b'));
    await t.service.clear();
    expect(await t.store.readHistory('u1')).toBeNull();
    expect(await t.store.listPending('u1')).toEqual([]);
  });
});

const deferred = () => {
  let resolve;
  const promise = new Promise((done) => (resolve = done));
  return { promise, resolve };
};

describe('carreras entre envíos, cargas y salida', () => {
  test('un id repetido deja en el servidor los valores corregidos', async () => {
    const t = setup();
    t.repository.insert.mockRejectedValueOnce(fail('conexion'));
    await t.service.register(value('a', 100));
    t.repository.insert.mockRejectedValueOnce(fail('duplicado'));
    await t.service.correct('a', { date: '2026-01-01', odometer: 150, amountCents: 1000 });
    expect(t.repository.update.mock.calls[0]).toMatchObject(['a', { odometer: 150 }]);
    expect(t.state().history).toMatchObject([{ id: 'a', odometer: 150 }]);
    expect(t.state().pending).toEqual([]);
  });

  test('una carga lenta no borra lo enviado mientras tanto', async () => {
    const t = setup();
    const slow = deferred();
    t.repository.list.mockImplementationOnce(() => slow.promise);
    const loading = t.service.load();
    await vi.waitFor(() => expect(t.repository.list).toHaveBeenCalled());
    await t.service.register(value('a'));
    slow.resolve([]);
    await loading;
    expect(ids(t.state().history)).toEqual(['a']);
    expect(ids(await t.store.readHistory('u1'))).toEqual(['a']);
  });

  test('un envío que no responde no deja el formulario esperando', async () => {
    const t = setup({ waitMs: 20 });
    t.repository.insert.mockImplementation(() => new Promise(() => {}));
    expect(await t.service.register(value('a'))).toBe('pendiente');
  });

  test('una carga que termina después de salir no vuelve a guardar la copia', async () => {
    const t = setup();
    const slow = deferred();
    t.repository.list.mockImplementationOnce(() => slow.promise);
    const loading = t.service.load();
    await vi.waitFor(() => expect(t.repository.list).toHaveBeenCalled());
    await t.service.clear();
    slow.resolve([value('a')]);
    await loading;
    expect(await t.store.readHistory('u1')).toBeNull();
  });

  test('si la copia local falla, salir sigue siendo posible', async () => {
    const t = setup();
    t.store.clearUser = async () => {
      throw new Error('base perdida');
    };
    await expect(t.service.clear()).resolves.toBeUndefined();
  });
});

describe('importar', () => {
  const batch = [value('a'), value('b', 200)];

  test('añade todo al historial y a la copia', async () => {
    const t = setup();
    await t.service.importMany(batch);
    expect(ids(t.state().history)).toEqual(['a', 'b']);
    expect(await t.store.readHistory('u1')).toHaveLength(2);
  });

  test('si falla no cambia nada', async () => {
    const t = setup();
    t.repository.insertMany.mockRejectedValue(fail('rechazado'));
    await expect(t.service.importMany(batch)).rejects.toMatchObject({ code: 'rechazado' });
    expect(t.state().history).toEqual([]);
  });

  test('un reintento tras perder la respuesta se confirma leyendo', async () => {
    const t = setup();
    t.repository.rows.push(...batch);
    t.repository.insertMany.mockRejectedValue(fail('duplicado'));
    await t.service.importMany(batch);
    expect(ids(t.state().history)).toEqual(['a', 'b']);
  });

  test('un duplicado parcial no se da por importado', async () => {
    const t = setup();
    t.repository.rows.push(batch[0]);
    t.repository.insertMany.mockRejectedValue(fail('duplicado'));
    await expect(t.service.importMany(batch)).rejects.toMatchObject({ code: 'duplicado' });
  });
});

describe('vehículos', () => {
  const vehicle = (changes) => ({
    id: 'v1',
    type: 'carro',
    name: 'Carro',
    createdAt: '2026-01-01',
    archivedAt: null,
    ...changes,
  });

  function withVehicles(list = [vehicle()], name = `db-${++database}`) {
    const vehicleRepository = {
      list: vi.fn(async () => list),
      insert: vi.fn(async (value) => ({ ...value, createdAt: '2026-02-01', archivedAt: null })),
      update: vi.fn(async (id, values) => ({ ...list.find((v) => v.id === id), ...values })),
      remove: vi.fn(async () => {}),
    };
    const repository = fakeRepository();
    const store = createLocalStore(name);
    const service = createTankingService({ repository, vehicleRepository, store, userId: 'u1' });
    let state;
    service.subscribe((next) => (state = next));
    return { service, repository, vehicleRepository, store, name, state: () => state };
  }

  test('se cargan, quedan en el dispositivo y sirven sin conexión', async () => {
    const online = withVehicles();
    await online.service.load();
    const offline = withVehicles([], online.name);
    offline.repository.list.mockRejectedValue(fail('conexion'));
    await offline.service.load();
    expect(offline.state().vehicles).toEqual([vehicle()]);
  });

  test('sin conexión y sin copia no se sabe cuáles hay', async () => {
    const t = withVehicles();
    t.vehicleRepository.list.mockRejectedValue(fail('conexion'));
    await t.service.load();
    expect(t.state().vehicles).toBeNull();
    await expect(t.service.register(value('a'))).resolves.toBe('enviado');
  });

  test('crear, archivar y reactivar', async () => {
    const t = withVehicles();
    await t.service.load();
    await t.service.saveVehicle({ id: 'v2', type: 'moto', name: 'Moto' });
    expect(ids(t.state().vehicles)).toEqual(['v1', 'v2']);
    await t.service.setArchived('v1', true);
    expect(t.state().vehicles[0].archivedAt).toBeTruthy();
    await t.service.setArchived('v1', false);
    expect(t.state().vehicles[0].archivedAt).toBeNull();
  });

  test('reintentar un alta que ya llegó no falla; una placa repetida sí', async () => {
    const t = withVehicles();
    await t.service.load();
    t.vehicleRepository.insert.mockRejectedValue(fail('duplicado'));
    await expect(t.service.saveVehicle({ id: 'v2', name: 'Moto' })).rejects.toMatchObject({
      code: 'duplicado',
    });
    t.vehicleRepository.list.mockResolvedValue([vehicle(), vehicle({ id: 'v2' })]);
    t.vehicleRepository.update.mockResolvedValue(vehicle({ id: 'v2', name: 'Moto' }));
    await t.service.saveVehicle({ id: 'v2', name: 'Moto' });
    expect(ids(t.state().vehicles)).toEqual(['v1', 'v2']);
  });

  test('no se elimina un vehículo con tanqueos por enviar', async () => {
    const t = withVehicles();
    await t.service.load();
    t.repository.insert.mockRejectedValue(fail('conexion'));
    await t.service.register({ ...value('a'), vehicleId: 'v1' });
    await expect(t.service.removeVehicle('v1')).rejects.toMatchObject({ code: 'pendientes' });
    expect(t.vehicleRepository.remove).not.toHaveBeenCalled();
  });
});
