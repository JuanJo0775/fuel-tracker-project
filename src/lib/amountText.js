// Escritura de un valor en pesos: puntos de miles automáticos y coma decimal.
const meaningful = (text) => text.replace(/[^\d,]/g, '');

function format(raw) {
  const [whole, ...rest] = raw.split(',');
  const decimals = rest.join('').slice(0, 2);
  const hasComma = raw.includes(',');
  const digits = whole.replace(/^0+(?=\d)/, '') || (hasComma ? '0' : '');
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return hasComma ? `${grouped},${decimals}` : grouped;
}

// Posición en el texto formateado tras `count` caracteres con significado.
function position(text, count) {
  let seen = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (seen === count) return i;
    if (text[i] !== '.') seen += 1;
  }
  return text.length;
}

export function editAmount(typed, caret, { data, inputType, previous } = {}) {
  let text = typed;
  let at = caret;
  // En muchos teclados la tecla decimal escribe un punto.
  if (data === '.') text = `${text.slice(0, at - 1)},${text.slice(at)}`;
  // Borrar solo un punto no cambiaría nada: se borra también la cifra anterior.
  if (
    inputType === 'deleteContentBackward' &&
    previous !== undefined &&
    meaningful(previous) === meaningful(text) &&
    at > 0
  ) {
    text = text.slice(0, at - 1) + text.slice(at);
    at -= 1;
  }
  const raw = meaningful(text);
  const result = format(raw);
  const before = meaningful(text.slice(0, at)).length;
  // Los ceros iniciales que se quitan (o el que se añade antes de la coma) mueven el cursor.
  const shift = meaningful(result).length - raw.length;
  const count =
    before === raw.length ? meaningful(result).length : Math.max(before + Math.min(shift, 0), 0);
  return { text: result, caret: position(result, count) };
}
