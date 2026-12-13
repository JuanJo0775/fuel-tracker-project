import { vi } from 'vitest';
import { createTankingService } from '../../src/application/tankings/tankingService.js';

export const fail = (code) => Object.assign(new Error(code), { code });

function memoryStore() {
  let history = null;
  let vehicles = null;
  const pending = new Map();
  return {
    saveHistory: async (_, list) => (history = list),
    readHistory: async () => history,
    putPending: async (_, item) => pending.set(item.tanking.id, { ...item, id: item.tanking.id }),
    listPending: async () => [...pending.values()],
    deletePending: async (_, id) => pending.delete(id),
    saveVehicles: async (_, list) => (vehicles = list),
    readVehicles: async () => vehicles,
    clearUser: async () => {
      vehicles = null;
      history = null;
      pending.clear();
    },
  };
}

// Servicio real con un repositorio falso: las pantallas se prueban con su comportamiento.
export const car = (changes) => ({
  id: 'carro',
  type: 'carro',
  name: 'Carro',
  plate: 'ABC123',
  brand: null,
  model: null,
  year: null,
  archivedAt: null,
  createdAt: '2026-01-01',
  ...changes,
});

function fakeVehicleRepository(initial) {
  let list = [...initial];
  return {
    list: vi.fn(async () => [...list]),
    insert: vi.fn(async (vehicle) => {
      const saved = { archivedAt: null, ...vehicle, createdAt: '2026-06-01' };
      list.push(saved);
      return saved;
    }),
    update: vi.fn(async (id, values) => {
      const saved = { ...list.find((row) => row.id === id), ...values };
      list = list.map((row) => (row.id === id ? saved : row));
      return saved;
    }),
    remove: vi.fn(async (id) => {
      list = list.filter((row) => row.id !== id);
    }),
  };
}

export function fakeTankings(rows = [], vehicles = [car()]) {
  let list = [...rows];
  const vehicleRepository = fakeVehicleRepository(vehicles);
  const repository = {
    list: vi.fn(async () => [...list]),
    insert: vi.fn(async (tanking) => {
      list.push(tanking);
      return tanking;
    }),
    insertMany: vi.fn(async (tankings) => {
      list.push(...tankings);
      return tankings;
    }),
    update: vi.fn(async (id, values) => {
      const saved = { ...list.find((row) => row.id === id), ...values };
      list = list.map((row) => (row.id === id ? saved : row));
      return saved;
    }),
    remove: vi.fn(async (id) => {
      list = list.filter((row) => row.id !== id);
    }),
  };
  const store = memoryStore();
  const create = (userId) => createTankingService({ repository, vehicleRepository, store, userId });
  return Object.assign(create, { repository, vehicleRepository, store });
}
