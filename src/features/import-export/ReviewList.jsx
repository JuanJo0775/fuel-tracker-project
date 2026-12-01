import { formatCop, formatDate, formatKm } from '../../lib/formatters.js';

const reasons = {
  guardado: 'Posible duplicado: ya está guardado.',
  archivo: 'Posible duplicado: se repite en el archivo.',
};
const PAGE = 300; // Suficiente para revisar sin volver lenta la pantalla.

// Primero lo que requiere atención: rechazados y duplicados.
const rank = (row) => (!row.value ? 0 : row.duplicate ? 1 : 2);

export default function ReviewList({ rows, isChosen, locked, onToggle }) {
  const sorted = [...rows].sort((a, b) => rank(a) - rank(b) || a.line - b.line);

  return (
    <>
      <ul className="divide-y divide-linea rounded-2xl bg-panel px-4">
        {sorted.slice(0, PAGE).map((row) => (
          <li key={row.line} className="py-2">
            {row.value ? (
              <label className="flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 size-5 accent-acento"
                  checked={isChosen(row)}
                  disabled={locked}
                  onChange={() => onToggle(row)}
                />
                <span>
                  <span className="block">
                    Línea {row.line}: {formatDate(row.value.date)}, {formatKm(row.value.odometer)},{' '}
                    {formatCop(row.value.amountCents)}
                  </span>
                  {row.duplicate && (
                    <span className="block text-sm text-alerta">{reasons[row.duplicate]}</span>
                  )}
                </span>
              </label>
            ) : (
              <p className="text-alerta">
                Línea {row.line}: {row.errors.join(' ')}
              </p>
            )}
          </li>
        ))}
      </ul>
      {sorted.length > PAGE && (
        <p className="text-suave">
          Se muestran {PAGE} de {sorted.length} filas, primero las rechazadas y las duplicadas.
        </p>
      )}
    </>
  );
}
