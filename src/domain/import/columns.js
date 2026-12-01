const synonyms = {
  date: ['fecha', 'dia', 'date'],
  odometer: ['kilometraje', 'odometro', 'km', 'kilometros', 'odometer'],
  amount: ['valor', 'importe', 'total', 'valor pagado', 'total pagado', 'monto', 'amount'],
};

const simplify = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();

// Propone qué columna es cada dato; lo que no reconoce lo elige la persona.
export function guessColumns(headers) {
  const names = headers.map(simplify);
  return Object.fromEntries(
    Object.entries(synonyms).map(([field, options]) => {
      const index = names.findIndex((name) => options.includes(name));
      return [field, index === -1 ? null : index];
    }),
  );
}
