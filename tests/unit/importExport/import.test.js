import { describe, expect, test } from 'vitest';
import { toCsv, toJson, exportName } from '../../../src/domain/export/serialize.js';
import { guessColumns } from '../../../src/domain/import/columns.js';
import { parseDate, reviewRows } from '../../../src/domain/import/rows.js';
import { readCsv, readJson } from '../../../src/infrastructure/files/csv.js';
import { tanking } from '../domain/tanking.js';

const today = '2026-11-30';
const mapping = { date: 0, odometer: 1, amount: 2 };
const review = (rows, existing = []) => reviewRows(rows, mapping, { existing, today });

describe('columnas', () => {
  test.each([
    [['Fecha', 'Kilometraje', 'Valor'], mapping],
    [['IMPORTE', 'Odómetro', ' fecha '], { date: 2, odometer: 1, amount: 0 }],
    [['dia', 'KM', 'Total pagado'], { date: 0, odometer: 1, amount: 2 }],
    [['a', 'b', 'c'], { date: null, odometer: null, amount: null }],
  ])('reconoce %o', (headers, expected) => {
    expect(guessColumns(headers)).toEqual(expected);
  });
});

describe('fechas', () => {
  test.each([
    ['2026-03-05', '2026-03-05'],
    ['05/03/2026', '2026-03-05'],
    ['5/3/2026', '2026-03-05'],
    [' 05/03/2026 ', '2026-03-05'],
  ])('lee %j', (text, expected) => {
    expect(parseDate(text)).toBe(expected);
  });

  test.each(['Marzo 30', '30/03', '03/05/26', '31/02/2026', '2026/03/05', ''])(
    'rechaza %j',
    (text) => {
      expect(parseDate(text)).toBeNull();
    },
  );
});

describe('revisión de filas', () => {
  test('acepta valores con $, puntos y espacios', () => {
    expect(review([['05/03/2026', '29.390', '$ 150.000']])).toEqual([
      {
        line: 2,
        value: { date: '2026-03-05', odometer: 29390, amountCents: 15000000 },
        errors: [],
        duplicate: null,
      },
    ]);
  });

  test('explica cada rechazo', () => {
    const [noYear, bad, empty] = review([
      ['Marzo 30', '29390', '150000'],
      ['05/03/2026', 'abc', '180.5'],
      ['', '', ''],
    ]);
    expect(noYear).toMatchObject({
      value: null,
      errors: ['Fecha no reconocida: usa DD/MM/AAAA, con año.'],
    });
    expect(bad.errors).toEqual([
      'Usa solo números enteros, por ejemplo 29390.',
      'Escribe el valor en pesos, por ejemplo 150.000.',
    ]);
    expect(empty.errors).toHaveLength(3);
  });

  test('rechaza fechas futuras', () => {
    expect(review([['01/12/2026', '1', '1000']])[0].errors).toEqual([
      'La fecha no puede ser futura.',
    ]);
  });

  test('marca duplicados con lo guardado y dentro del archivo', () => {
    const saved = [tanking('2026-03-05', 100, { amountCents: 100000 })];
    const rows = [
      ['05/03/2026', '100', '1000'],
      ['06/03/2026', '200', '1000'],
      ['06/03/2026', '200', '1000'],
      ['06/03/2026', '200', '2000'],
    ];
    expect(review(rows, saved).map((row) => row.duplicate)).toEqual([
      'guardado',
      null,
      'archivo',
      null,
    ]);
  });
});

describe('exportación', () => {
  const list = [
    tanking('2026-03-06', 200, { amountCents: 15000050, userId: 'secreto' }),
    tanking('2026-03-05', 100, { amountCents: 100000 }),
  ];

  test('genera CSV para hojas de cálculo y solo con los datos del tanqueo', () => {
    expect(toCsv(list)).toBe(
      '\uFEFFFecha;Kilometraje;Valor\r\n2026-03-05;100;1000\r\n2026-03-06;200;150000,5\r\n',
    );
    const vehicle = { id: 'x', type: 'moto', name: 'Moto', plate: 'ABC12D', year: 2024 };
    expect(JSON.parse(toJson(list, vehicle))).toEqual({
      vehiculo: {
        tipo: 'moto',
        nombre: 'Moto',
        placa: 'ABC12D',
        marca: null,
        modelo: null,
        ano: 2024,
      },
      tanqueos: [
        { fecha: '2026-03-05', kilometraje: 100, valor: 1000 },
        { fecha: '2026-03-06', kilometraje: 200, valor: 150000.5 },
      ],
    });
    expect(exportName('csv', today, 'ABC12D')).toBe('fuel-tracker-ABC12D-2026-11-30.csv');
    expect(exportName('csv', today, null)).toBe('fuel-tracker-2026-11-30.csv');
  });

  test.each([
    ['lo que exporta la app', toJson(list, { type: 'carro', name: 'Carro', plate: null })],
    ['una lista simple', JSON.stringify(JSON.parse(toJson(list)).tanqueos)],
  ])('se puede importar en JSON %s', (_, text) => {
    const { headers, rows, lines } = readJson(text);
    const result = reviewRows(rows, guessColumns(headers), { existing: [], today, lines });
    expect(result.map((row) => row.value)).toEqual([
      { date: '2026-03-05', odometer: 100, amountCents: 100000 },
      { date: '2026-03-06', odometer: 200, amountCents: 15000050 },
    ]);
  });

  test.each([
    ['texto que no es JSON', '{', /no es un JSON válido/],
    ['sin lista', '{"a":1}', /no contiene una lista/],
    ['lista vacía', '[]', /no tiene registros/],
    ['elementos que no son objetos', '[1,2]', /no tiene registros/],
    ['menos de tres datos', '[{"fecha":"2026-01-01"}]', /fecha, kilometraje y valor/],
    ['demasiadas filas', JSON.stringify(Array(5001).fill({ a: 1, b: 2, c: 3 })), /5\.000/],
  ])('rechaza JSON con %s', (_, text, message) => {
    expect(() => readJson(text)).toThrow(message);
  });

  test('lo exportado se puede volver a importar sin cambios', () => {
    const { headers, rows } = readCsv(toCsv(list));
    const result = reviewRows(rows, guessColumns(headers), { existing: [], today });
    expect(result.map((row) => row.value)).toEqual([
      { date: '2026-03-05', odometer: 100, amountCents: 100000 },
      { date: '2026-03-06', odometer: 200, amountCents: 15000050 },
    ]);
  });
});

describe('lectura de CSV', () => {
  test('detecta separador, comillas y BOM, y omite líneas vacías', () => {
    expect(readCsv('\uFEFFFecha,Km,Valor\n"05/03/2026",100,"150.000"\n\n')).toEqual({
      headers: ['Fecha', 'Km', 'Valor'],
      rows: [['05/03/2026', '100', '150.000']],
      lines: [2],
    });
  });

  test.each([
    ['', 'El archivo está vacío.'],
    ['Fecha;Km;Valor\n', 'El archivo no tiene registros debajo de los encabezados.'],
    ['solo una columna\nx', 'No parece un CSV con al menos tres columnas.'],
    [`a;b;c\n${'1;2;3\n'.repeat(5001)}`, 'El archivo tiene más de 5.000 filas.'],
  ])('rechaza un archivo no válido', (text, message) => {
    expect(() => readCsv(text)).toThrow(message);
  });
});

describe('filas descuadradas y números de línea', () => {
  const check = (text) => {
    const { headers, rows, lines } = readCsv(text);
    return reviewRows(rows, guessColumns(headers), {
      existing: [],
      today,
      lines,
      width: headers.length,
    });
  };

  test.each([
    'Fecha,Km,Valor\n2026-03-05,29,390,150.000\n',
    'Fecha,Km,Valor\n2026-03-05,29390,150,000\n',
    'Fecha;Km;Valor\n2026-03-05;29390\n',
  ])('rechaza una fila con otro número de columnas: %j', (text) => {
    const [row] = check(text);
    expect(row.value).toBeNull();
    expect(row.errors[0]).toMatch(/columnas/);
  });

  test('tolera separadores sobrantes vacíos al final', () => {
    expect(check('Fecha;Km;Valor\n05/03/2026;1;1000;;\n')[0].errors).toEqual([]);
  });

  test('el número de línea es el del archivo aunque haya vacías o celdas partidas', () => {
    const text =
      'Fecha;Km;Valor;Nota\n05/03/2026;1;1000;a\n\n;;;\n06/03/2026;2;1000;"dos\nlíneas"\n07/03/2026;3;1000;b\n';
    expect(check(text).map((row) => row.line)).toEqual([2, 5, 7]);
  });
});
