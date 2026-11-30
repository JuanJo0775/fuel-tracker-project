export const BIG_JUMP_KM = 2000;

const compareValues = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// Orden estable: fecha, kilometraje y creación.
const compareTankings = (a, b) =>
  compareValues(a.date, b.date) ||
  a.odometer - b.odometer ||
  compareValues(a.createdAt ?? '', b.createdAt ?? '');

export const sortTankings = (list) => [...list].sort(compareTankings);

// Tras una disminución no se sabe cuál de los dos datos está mal: el intervalo siguiente
// también se excluye hasta que se corrija, para no mostrar kilómetros inflados.
function interval(previous, current) {
  if (!previous) return { distanceKm: null, interval: 'primero', bigJump: false };
  const distance = current.odometer - previous.odometer;
  if (distance < 0) return { distanceKm: null, interval: 'invalido', bigJump: false };
  const bigJump = distance > BIG_JUMP_KM;
  if (previous.interval === 'invalido') {
    return { distanceKm: null, interval: 'excluido', bigJump };
  }
  return { distanceKm: distance, interval: 'valido', bigJump };
}

export function withIntervals(list) {
  const sorted = sortTankings(list);
  const result = [];
  sorted.forEach((tanking, index) => {
    const previous = result[index - 1];
    result.push({
      ...tanking,
      ...interval(previous, tanking),
      sameDate: [previous, sorted[index + 1]].some((other) => other?.date === tanking.date),
      previousDate: previous?.date ?? null,
    });
  });
  return result;
}

// Avisos que no bloquean: el usuario decide si el dato es correcto.
export function consistencyWarnings(candidate, others) {
  // Un registro nuevo se considera el último de los creados.
  const entry = { ...candidate, createdAt: candidate.createdAt ?? '￿' };
  const sorted = sortTankings([...others.filter((other) => other.id !== entry.id), entry]);
  const index = sorted.indexOf(entry);
  const previous = sorted[index - 1];
  const next = sorted[index + 1];

  // En la misma fecha el orden sale del kilometraje, así que se mira la fecha anterior o posterior.
  const before = sorted.slice(0, index).findLast((other) => other.date < entry.date) ?? previous;
  const after = sorted.slice(index + 1).find((other) => other.date > entry.date) ?? next;

  const warnings = [];
  if (before && entry.odometer < before.odometer) warnings.push('menor-que-anterior');
  if (after && entry.odometer > after.odometer) warnings.push('mayor-que-siguiente');
  const jumps = [previous, next].some(
    (other) => other && Math.abs(entry.odometer - other.odometer) > BIG_JUMP_KM,
  );
  if (jumps) warnings.push('salto-grande');
  return warnings;
}
