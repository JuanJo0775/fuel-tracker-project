import { sortTankings, withIntervals } from '../../domain/tankings/calculations.js';
import { formatKm } from '../../lib/formatters.js';

const BAD = {
  invalido: 'Kilometraje menor que el anterior',
  excluido: 'Tramo sin contar: revisa el dato',
};

// Tramo que une cada tanqueo con el anterior. Los pendientes solo se calculan para mostrarlos.
function segment(entry, older) {
  if (entry.status) {
    if (!older) return null;
    const distance = entry.odometer - older.odometer;
    return distance < 0
      ? { kind: 'mal', text: BAD.invalido }
      : { kind: 'pendiente', text: formatKm(distance) };
  }
  if (entry.interval === 'primero') return null;
  if (BAD[entry.interval]) return { kind: 'mal', text: BAD[entry.interval] };
  const text = formatKm(entry.distanceKm);
  return { kind: '', text: entry.bigJump ? `${text}: salto grande, revísalo` : text };
}

// Del más reciente al más antiguo, con las distancias calculadas sobre todo el historial.
export function buildRoute(history, pending) {
  const waiting = pending.map((item) => ({ ...item.tanking, status: item.status }));
  const sorted = sortTankings([...withIntervals(history), ...waiting]);
  return sorted
    .map((entry, index) => ({ ...entry, segment: segment(entry, sorted[index - 1]) }))
    .reverse();
}
