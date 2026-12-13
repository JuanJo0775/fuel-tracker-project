import { openDB } from 'idb';

// Copia del historial y cola de envíos en el dispositivo, siempre separadas por usuario.
const vehiclesKey = (userId) => `vehiculos:${userId}`;

export function createLocalStore(name = 'fuel-tracker') {
  let database;
  const db = () =>
    (database ??= openDB(name, 1, {
      upgrade(created) {
        created.createObjectStore('history', { keyPath: 'userId' });
        created.createObjectStore('pending', { keyPath: ['userId', 'id'] });
      },
    }));
  const userRange = (userId) => IDBKeyRange.bound([userId, ''], [userId, '￿']);

  return {
    async saveHistory(userId, list) {
      await (await db()).put('history', { userId, list });
    },
    async readHistory(userId) {
      return (await (await db()).get('history', userId))?.list ?? null;
    },
    async saveVehicles(userId, list) {
      await (await db()).put('history', { userId: vehiclesKey(userId), list });
    },
    async readVehicles(userId) {
      return (await (await db()).get('history', vehiclesKey(userId)))?.list ?? null;
    },
    async putPending(userId, item) {
      await (await db()).put('pending', { ...item, userId, id: item.tanking.id });
    },
    async listPending(userId) {
      const items = await (await db()).getAll('pending', userRange(userId));
      return items.sort((a, b) => a.queuedAt.localeCompare(b.queuedAt));
    },
    async deletePending(userId, id) {
      await (await db()).delete('pending', [userId, id]);
    },
    async clearUser(userId) {
      const connection = await db();
      await connection.delete('history', userId);
      await connection.delete('history', vehiclesKey(userId));
      await connection.delete('pending', userRange(userId));
    },
  };
}
