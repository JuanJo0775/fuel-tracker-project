import { isValidDate } from '../shared/dates.js';
import { validateTanking } from '../tankings/validations.js';

const DATE_ERROR = 'Fecha no reconocida: usa DD/MM/AAAA, con año.';

// Solo formatos sin ambigüedad: AAAA-MM-DD o DD/MM/AAAA.
export function parseDate(text) {
  const value = text.trim();
  const local = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = local
    ? `${local[3]}-${local[2].padStart(2, '0')}-${local[1].padStart(2, '0')}`
    : value;
  return isValidDate(iso) ? iso : null;
}

const key = (t) => `${t.date}|${t.odometer}|${t.amountCents}`;

function checkRow(cells, mapping, today) {
  const cell = (field) => String(cells[mapping[field]] ?? '').trim();
  const rawDate = cell('date');
  const date = parseDate(rawDate);
  const { value, errors } = validateTanking(
    {
      date: date ?? '',
      odometer: cell('odometer'),
      amount: cell('amount').replace(/[$\s]/g, ''),
    },
    { today },
  );
  if (rawDate && !date) errors.date = DATE_ERROR;
  return { value, errors: Object.values(errors) };
}

// La primera fila de datos es la línea 2 del archivo, bajo los encabezados.
export function reviewRows(rows, mapping, { existing, today }) {
  const saved = new Set(existing.map(key));
  const seen = new Set();
  return rows.map((cells, index) => {
    const { value, errors } = checkRow(cells, mapping, today);
    let duplicate = null;
    if (value) {
      if (saved.has(key(value))) duplicate = 'guardado';
      else if (seen.has(key(value))) duplicate = 'archivo';
      seen.add(key(value));
    }
    return { line: index + 2, value, errors, duplicate };
  });
}
