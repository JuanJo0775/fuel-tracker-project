import { vi } from 'vitest';
import { createTankingService } from '../../src/application/tankings/tankingService.js';

export const fail = (code) => Object.assign(new Error(code), { code });

function memoryStore() {
  let history = null;
  const pending = new Map();
  return {
    saveHistory: async (_, list) => (history = list),
    readHistory: async () => history,
    putPending: async (_, item) => pending.set(item.tanking.id, { ...item, id: item.tanking.id }),
    listPending: async () => [...pending.values()],
    deletePending: async (_, id) => pending.delete(id),
    clearUser: async () => {
      history = null;
      pending.clear();
    },
  };
}

// Servicio real con un repositorio falso: las pantallas se prueban con su comportamiento.
export function fakeTankings(rows = []) {
  let list = [...rows];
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
  const create = (userId) => createTankingService({ repository, store, userId });
  return Object.assign(create, { repository, store });
}
