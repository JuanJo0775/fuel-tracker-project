import Papa from 'papaparse';

export const MAX_ROWS = 5000;

export class FileError extends Error {}

export function readCsv(text) {
  const content = text.replace(/^\uFEFF/, '');
  if (!content.trim()) throw new FileError('El archivo está vacío.');
  const { data } = Papa.parse(content, { delimitersToGuess: [';', ',', '\t', '|'] });
  // Se cuenta la línea real del archivo: hay líneas vacías y celdas que ocupan varias.
  let next = 1;
  const records = [];
  for (const cells of data) {
    if (cells.some((cell) => cell.trim())) records.push({ cells, line: next });
    next += 1 + cells.join('').split('\n').length - 1;
  }
  const headers = records[0]?.cells ?? [];
  const rows = records.slice(1).map((record) => record.cells);
  const lines = records.slice(1).map((record) => record.line);
  if (headers.length < 3) {
    throw new FileError('No parece un CSV con al menos tres columnas.');
  }
  if (rows.length === 0) {
    throw new FileError('El archivo no tiene registros debajo de los encabezados.');
  }
  if (rows.length > MAX_ROWS) throw new FileError('El archivo tiene más de 5.000 filas.');
  return { headers, rows, lines };
}

// El JSON que exporta la app o una lista de objetos: se entrega con la misma forma que el CSV.
export function readJson(text) {
  let data;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new FileError('El archivo no es un JSON válido.');
  }
  const list = Array.isArray(data) ? data : data?.tanqueos;
  if (!Array.isArray(list)) throw new FileError('El archivo no contiene una lista de tanqueos.');
  const records = list
    .map((item, index) => ({ item, line: index + 1 }))
    .filter(({ item }) => item && typeof item === 'object' && !Array.isArray(item));
  if (records.length === 0) throw new FileError('El archivo no tiene registros.');
  if (list.length > MAX_ROWS) throw new FileError('El archivo tiene más de 5.000 filas.');
  const headers = [...new Set(records.flatMap(({ item }) => Object.keys(item)))];
  if (headers.length < 3) throw new FileError('Cada registro necesita fecha, kilometraje y valor.');
  // Los números van con coma decimal, que es como los lee la revisión.
  const cell = (value) =>
    typeof value === 'number' ? String(value).replace('.', ',') : String(value ?? '');
  const rows = records.map(({ item }) => headers.map((header) => cell(item[header])));
  return { headers, rows, lines: records.map(({ line }) => line) };
}

// Excel en Windows suele guardar en Windows-1252: se reintenta si UTF-8 no sirve.
export async function readFile(file) {
  const bytes = await file.arrayBuffer();
  const read = /\.json$/i.test(file.name) ? readJson : readCsv;
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    text = new TextDecoder('windows-1252').decode(bytes);
  }
  return read(text);
}

const KEEP_MS = 60_000;

export async function download(name, content, type, { share = false } = {}) {
  const file = new File([content], name, { type: `${type};charset=utf-8` });
  // En iPhone la app instalada ignora los enlaces de descarga: se usa el menú de compartir.
  if (share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'compartido';
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelado';
      throw error;
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Safari cancela la descarga si el enlace se libera enseguida.
  setTimeout(() => URL.revokeObjectURL(url), KEEP_MS);
  return 'descargado';
}
