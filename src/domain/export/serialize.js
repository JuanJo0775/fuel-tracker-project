import { decimalFromCents } from '../shared/money.js';
import { sortTankings } from '../tankings/calculations.js';

// Solo los datos del tanqueo: nada de identificadores ni de la sesión.
const plain = (list) =>
  sortTankings(list).map((t) => ({
    fecha: t.date,
    kilometraje: t.odometer,
    valor: decimalFromCents(t.amountCents),
  }));

// Para hojas de cálculo en español: ';', coma decimal y marca BOM para los acentos.
export function toCsv(list) {
  const lines = plain(list).map(
    (t) => `${t.fecha};${t.kilometraje};${String(t.valor).replace('.', ',')}`,
  );
  return `\uFEFF${['Fecha;Kilometraje;Valor', ...lines].join('\r\n')}\r\n`;
}

const about = (vehicle) => ({
  tipo: vehicle.type,
  nombre: vehicle.name,
  placa: vehicle.plate ?? null,
  marca: vehicle.brand ?? null,
  modelo: vehicle.model ?? null,
  ano: vehicle.year ?? null,
});

export function toJson(list, vehicle) {
  const content = { vehiculo: vehicle ? about(vehicle) : null, tanqueos: plain(list) };
  return `${JSON.stringify(content, null, 2)}\n`;
}

export const exportName = (extension, today, plate) =>
  `${['fuel-tracker', plate, today].filter(Boolean).join('-')}.${extension}`;
