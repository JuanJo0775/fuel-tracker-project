import { vehicleIdOf } from '../../domain/vehicles/vehicles.js';

// Decide qué se envía y cuándo. El repositorio y la copia local se reciben desde fuera.
export function createTankingService({
  repository,
  store,
  userId,
  vehicleRepository = { list: async () => null },
  now = () => new Date().toISOString(),
  waitMs = 6000,
}) {
  let state = {
    phase: 'cargando',
    history: [],
    pending: [],
    vehicles: null, // null: todavía no se sabe cuáles hay.
    settled: false, // Ya terminó el primer intento de lectura.
    stale: false,
    needsSession: false,
  };
  const listeners = new Set();
  let running = null;
  let requested = false;
  let sending = null;
  let closed = false;
  let writes = 0; // Cambios confirmados: una lectura anterior a ellos ya no vale.

  function publish(changes) {
    state = { ...state, ...changes };
    listeners.forEach((listener) => listener(state));
  }

  // La copia local es una comodidad: si falla, la operación en el servidor sigue siendo válida.
  async function local(operation, fallback = null) {
    try {
      return await operation();
    } catch (error) {
      console.warn('No se pudo usar la copia local', error);
      return fallback;
    }
  }

  async function refreshPending() {
    publish({ pending: await local(() => store.listPending(userId), state.pending) });
  }

  async function setHistory(history, changes = {}) {
    publish({ history, ...changes });
    await local(() => store.saveHistory(userId, history));
  }

  const without = (id) => state.history.filter((tanking) => tanking.id !== id);

  async function setVehicles(vehicles) {
    publish({ vehicles });
    await local(() => store.saveVehicles(userId, vehicles));
  }

  // El cambio ya está en el servidor: se refleja sin esperar otra lectura.
  async function keep(vehicle) {
    writes += 1;
    const others = (state.vehicles ?? []).filter((other) => other.id !== vehicle.id);
    const byAge = (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
    await setVehicles([...others, vehicle].sort(byAge));
  }

  async function accept(tanking) {
    if (closed) return;
    writes += 1;
    await setHistory([...without(tanking.id), tanking], { needsSession: false });
    await store.deletePending(userId, tanking.id);
    await refreshPending();
    // La base pudo crear un vehículo al recibir un tanqueo que no lo traía.
    const unknown = state.vehicles && !state.vehicles.some((v) => v.id === tanking.vehicleId);
    if (tanking.vehicleId && unknown) {
      const vehicles = await local(() => vehicleRepository.list());
      if (vehicles) await setVehicles(vehicles);
    }
  }

  // Un id repetido significa que ya llegó: se igualan sus valores, por si se corrigieron después.
  async function send(item) {
    try {
      return await repository.insert(item.tanking, userId);
    } catch (error) {
      if (error.code !== 'duplicado') throw error;
      return repository.update(item.id, item.tanking);
    }
  }

  async function drain() {
    while (!closed) {
      const items = await store.listPending(userId);
      const item = items.find((candidate) => candidate.status === 'pendiente');
      if (!item) return;
      sending = item.id;
      try {
        await accept(await send(item));
      } catch (error) {
        if (error.code === 'rechazado') {
          await store.putPending(userId, { ...item, status: 'atencion', reason: error.code });
          await refreshPending();
        } else {
          if (error.code === 'sesion') publish({ needsSession: true });
          requested = false;
          return;
        }
      } finally {
        sending = null;
      }
    }
  }

  function sync() {
    requested = true;
    running ??= (async () => {
      try {
        while (requested) {
          requested = false;
          await drain();
        }
      } catch (error) {
        console.warn('No se pudo sincronizar', error);
      } finally {
        running = null;
      }
    })();
    return running;
  }

  async function pendingItem(id) {
    if (sending === id) throw Object.assign(new Error('enviando'), { code: 'enviando' });
    return (await store.listPending(userId)).find((item) => item.id === id);
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      listener(state);
      return () => listeners.delete(listener);
    },

    async load() {
      await refreshPending();
      const copy = await local(() => store.readHistory(userId));
      const cached = await local(() => store.readVehicles(userId));
      if (cached && state.vehicles === null) publish({ vehicles: cached });
      if (copy && state.phase !== 'listo') publish({ history: copy, phase: 'listo', stale: true });
      try {
        let history;
        let vehicles;
        let before;
        do {
          before = writes;
          [history, vehicles] = await Promise.all([repository.list(), vehicleRepository.list()]);
        } while (before !== writes && !closed);
        if (!closed) {
          if (vehicles) await setVehicles(vehicles);
          await setHistory(history, {
            phase: 'listo',
            stale: false,
            needsSession: false,
            settled: true,
          });
        }
      } catch (error) {
        publish({
          phase: copy || state.phase === 'listo' ? 'listo' : 'error',
          stale: true,
          settled: true,
          needsSession: error.code === 'sesion',
        });
      }
    },

    sync,

    // Solo se da por guardado lo que está en la cola o confirmado por el servidor.
    async register(value) {
      const queuedAt = now();
      const tanking = { ...value, createdAt: queuedAt };
      await store.putPending(userId, { tanking, status: 'pendiente', queuedAt });
      await refreshPending();
      // La entrada ya está a salvo en la cola: no se espera indefinidamente al envío.
      let timer;
      await Promise.race([sync(), new Promise((done) => (timer = setTimeout(done, waitMs)))]);
      clearTimeout(timer);
      return state.pending.find((item) => item.id === value.id)?.status ?? 'enviado';
    },

    async correct(id, values) {
      const item = await pendingItem(id);
      if (!item) return;
      const tanking = { ...item.tanking, ...values, id };
      await store.putPending(userId, { tanking, status: 'pendiente', queuedAt: item.queuedAt });
      await refreshPending();
      await sync();
    },

    async discard(id) {
      await pendingItem(id);
      await store.deletePending(userId, id);
      await refreshPending();
    },

    async importMany(values) {
      let saved;
      try {
        saved = await repository.insertMany(values, userId);
      } catch (error) {
        if (error.code !== 'duplicado') throw error;
        // Quizá entró y se perdió la respuesta: se confirma leyendo antes de darlo por hecho.
        const current = await repository.list();
        const ids = new Set(values.map((value) => value.id));
        saved = current.filter((tanking) => ids.has(tanking.id));
        if (saved.length !== values.length) throw error;
      }
      writes += 1;
      const added = new Set(saved.map((tanking) => tanking.id));
      await setHistory([...state.history.filter((t) => !added.has(t.id)), ...saved]);
    },

    async update(id, values) {
      const saved = await repository.update(id, values);
      writes += 1;
      await setHistory([...without(id), saved]);
    },

    async remove(id) {
      await repository.remove(id);
      writes += 1;
      await setHistory(without(id));
    },

    async saveVehicle(vehicle) {
      if (state.vehicles?.some((other) => other.id === vehicle.id)) {
        return keep(await vehicleRepository.update(vehicle.id, vehicle));
      }
      try {
        return await keep(await vehicleRepository.insert(vehicle, userId));
      } catch (error) {
        if (error.code !== 'duplicado') throw error;
        // Puede ser la placa de otro, o este mismo que ya había llegado.
        const current = await vehicleRepository.list();
        if (!current.some((other) => other.id === vehicle.id)) throw error;
        return keep(await vehicleRepository.update(vehicle.id, vehicle));
      }
    },

    async setArchived(id, archived) {
      const archivedAt = archived ? now() : null;
      await keep(await vehicleRepository.update(id, { archivedAt }));
    },

    async removeVehicle(id) {
      const items = await local(() => store.listPending(userId), state.pending);
      if (items.some((item) => vehicleIdOf(item.tanking, state.vehicles ?? []) === id)) {
        throw Object.assign(new Error('pendientes'), { code: 'pendientes' });
      }
      await vehicleRepository.remove(id);
      writes += 1;
      await setVehicles(state.vehicles.filter((vehicle) => vehicle.id !== id));
    },

    // Tras limpiar, nada de lo que estuviera en curso vuelve a escribir en el dispositivo.
    async clear() {
      closed = true;
      await running;
      await local(() => store.clearUser(userId));
      publish({ history: [], pending: [], vehicles: null });
    },

    // Si al final no se pudo cerrar la sesión, el servicio vuelve a funcionar.
    reopen() {
      closed = false;
    },
  };
}
