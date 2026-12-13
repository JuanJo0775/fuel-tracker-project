import { run, single } from './query.js';

const COLUMNS = 'id, type, name, plate, brand, model, year, archived_at, created_at';
const FIELDS = ['type', 'name', 'plate', 'brand', 'model', 'year'];

const toVehicle = ({ archived_at: archivedAt, created_at: createdAt, ...row }) => ({
  ...row,
  archivedAt,
  createdAt,
});

// Solo lo que se envía cambia: archivar no toca los demás datos.
function toRow(values) {
  const row = Object.fromEntries(
    FIELDS.filter((field) => values[field] !== undefined).map((field) => [field, values[field]]),
  );
  if (values.archivedAt !== undefined) row.archived_at = values.archivedAt;
  return row;
}

export function createVehicleRepository(client) {
  const table = () => client.from('vehicles');

  return {
    async list() {
      const rows = await run(table().select(COLUMNS).order('created_at').order('id'));
      return rows.map(toVehicle);
    },
    async insert(vehicle, userId) {
      const row = { id: vehicle.id, ...toRow(vehicle), user_id: userId };
      return toVehicle(single(await run(table().insert(row).select(COLUMNS))));
    },
    async update(id, values) {
      const query = table().update(toRow(values)).eq('id', id).select(COLUMNS);
      return toVehicle(single(await run(query)));
    },
    async remove(id) {
      single(await run(table().delete().eq('id', id).select('id')));
    },
  };
}
