export const ACCENTS = ['azul', 'turquesa', 'verde', 'violeta', 'magenta', 'rojo'];
export const MODES = ['auto', 'claro', 'oscuro'];

const KEY = 'fuel-tracker:apariencia';
const DEFAULTS = { color: 'azul', mode: 'auto' };

export function readPreferences(storage) {
  try {
    const saved = JSON.parse(storage.getItem(KEY)) ?? {};
    return {
      color: ACCENTS.includes(saved.color) ? saved.color : DEFAULTS.color,
      mode: MODES.includes(saved.mode) ? saved.mode : DEFAULTS.mode,
    };
  } catch {
    return DEFAULTS; // Almacenamiento bloqueado o contenido ilegible.
  }
}

export function savePreferences(storage, preferences) {
  try {
    storage.setItem(KEY, JSON.stringify(preferences));
  } catch {
    // Sin almacenamiento, la preferencia dura lo que dure la pestaña.
  }
}
