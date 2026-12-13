export const normalizePlate = (text) =>
  String(text ?? '')
    .replace(/[\s-]/g, '')
    .toUpperCase();

const optional = (text) => String(text ?? '').trim() || null;

export function validateVehicle(values, { today }) {
  const errors = {};
  const name = String(values.name ?? '').trim();
  const plate = normalizePlate(values.plate);
  const brand = optional(values.brand);
  const model = optional(values.model);
  const yearText = optional(values.year);
  const year = yearText === null ? null : Number(yearText);
  const lastYear = Number(today.slice(0, 4)) + 1; // Los modelos nuevos salen un año antes.

  if (!name) errors.name = 'Escribe un nombre.';
  else if (name.length > 40) errors.name = 'Máximo 40 caracteres.';
  if (!plate) errors.plate = 'Escribe la placa.';
  else if (!/^[A-Z0-9]{5,7}$/.test(plate))
    errors.plate = 'La placa tiene de 5 a 7 letras y números.';
  if (brand?.length > 40) errors.brand = 'Máximo 40 caracteres.';
  if (model?.length > 40) errors.model = 'Máximo 40 caracteres.';
  if (year !== null && !(Number.isInteger(year) && year >= 1900 && year <= lastYear)) {
    errors.year = `Escribe un año entre 1900 y ${lastYear}.`;
  }

  const type = values.type === 'moto' ? 'moto' : 'carro';
  const value = Object.keys(errors).length ? null : { type, name, plate, brand, model, year };
  return { value, errors };
}

export const activeVehicles = (list) => list.filter((vehicle) => !vehicle.archivedAt);

// `viewing` permite consultar un archivado sin que quede como el habitual.
export function chooseVehicle(list, { remembered, viewing } = {}) {
  const viewed = list.find((vehicle) => vehicle.id === viewing);
  if (viewed) return viewed;
  const active = activeVehicles(list);
  if (active.length === 1) return active[0];
  return active.find((vehicle) => vehicle.id === remembered) ?? null;
}

// Lo guardado antes de existir los vehículos es del más antiguo, igual que en la base.
export function vehicleIdOf(tanking, list) {
  if (tanking.vehicleId) return tanking.vehicleId;
  const oldest = [...list].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
  )[0];
  return oldest?.id;
}
