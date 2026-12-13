import { centsFromDecimal, decimalFromCents } from '../../domain/shared/money.js';
import { run, single } from './query.js';

export { RepositoryError } from './query.js';

const PAGE = 1000; // Límite de filas por consulta de Supabase.
const COLUMNS = 'id, date, odometer, amount, created_at, vehicle_id';

const toTanking = (row) => ({
  id: row.id,
  date: row.date,
  odometer: Number(row.odometer),
  amountCents: centsFromDecimal(row.amount),
  createdAt: row.created_at,
  ...(row.vehicle_id && { vehicleId: row.vehicle_id }),
});

const toRow = ({ date, odometer, amountCents, vehicleId }) => ({
  date,
  odometer,
  amount: decimalFromCents(amountCents),
  ...(vehicleId && { vehicle_id: vehicleId }),
});

export function createTankingRepository(client) {
  const table = () => client.from('tankings');

  return {
    async list() {
      const rows = [];
      for (let from = 0; ; from += PAGE) {
        const page = await run(
          table()
            .select(COLUMNS)
            .order('date')
            .order('id')
            .range(from, from + PAGE - 1),
        );
        rows.push(...page);
        if (page.length < PAGE) return rows.map(toTanking);
      }
    },
    // El propietario va explícito: si la sesión es de otra persona, la base lo rechaza.
    async insert(tanking, userId) {
      const row = { id: tanking.id, ...toRow(tanking), user_id: userId };
      return toTanking(single(await run(table().insert(row).select(COLUMNS))));
    },
    // Una sola petición es una sola transacción: entran todos o ninguno.
    async insertMany(tankings, userId) {
      const rows = tankings.map((t) => ({ id: t.id, ...toRow(t), user_id: userId }));
      const saved = await run(table().insert(rows).select(COLUMNS));
      return saved.map(toTanking);
    },
    async update(id, values) {
      const query = table().update(toRow(values)).eq('id', id).select(COLUMNS);
      return toTanking(single(await run(query)));
    },
    async remove(id) {
      single(await run(table().delete().eq('id', id).select('id')));
    },
  };
}
