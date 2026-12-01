import Papa from 'papaparse';

export const MAX_ROWS = 5000;

export class FileError extends Error {}

export function readCsv(text) {
  const content = text.replace(/^\uFEFF/, '');
  if (!content.trim()) throw new FileError('El archivo está vacío.');
  const { data } = Papa.parse(content, {
    skipEmptyLines: 'greedy',
    delimitersToGuess: [';', ',', '\t', '|'],
  });
  const [headers, ...rows] = data;
  if (headers.length < 3) {
    throw new FileError('No parece un CSV con al menos tres columnas.');
  }
  if (rows.length === 0) {
    throw new FileError('El archivo no tiene registros debajo de los encabezados.');
  }
  if (rows.length > MAX_ROWS) throw new FileError('El archivo tiene más de 5.000 filas.');
  return { headers, rows };
}

// Excel en Windows suele guardar en Windows-1252: se reintenta si UTF-8 no sirve.
export async function readFile(file) {
  const bytes = await file.arrayBuffer();
  try {
    return readCsv(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch (error) {
    if (error instanceof FileError) throw error;
    return readCsv(new TextDecoder('windows-1252').decode(bytes));
  }
}

export function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
