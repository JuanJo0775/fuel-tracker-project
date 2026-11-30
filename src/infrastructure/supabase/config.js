export class ConfigError extends Error {}

// Se acepta solo lo que es público: la clave publicable o la antigua clave anónima (JWT).
function isPublicKey(key) {
  if (key.startsWith('sb_publishable_')) return true;
  const payload = key.split('.')[1];
  if (!payload) return false;
  try {
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).role === 'anon';
  } catch {
    return false; // No es un JWT legible: no se puede considerar pública.
  }
}

export function readConfig(env) {
  const url = env.VITE_SUPABASE_URL?.trim();
  const key = env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) {
    throw new ConfigError('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY.');
  }
  if (!isPublicKey(key)) {
    throw new ConfigError('La clave del navegador debe ser la publicable, nunca una secreta.');
  }
  return { url, key };
}
