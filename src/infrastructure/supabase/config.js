export class ConfigError extends Error {}

function isServiceKey(key) {
  if (key.startsWith('sb_secret_')) return true;
  const payload = key.split('.')[1];
  if (!payload) return false;
  try {
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role';
  } catch {
    return false; // No es un JWT: no hay rol que revisar.
  }
}

export function readConfig(env) {
  const url = env.VITE_SUPABASE_URL?.trim();
  const key = env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) {
    throw new ConfigError('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY.');
  }
  if (isServiceKey(key)) {
    throw new ConfigError('La clave del navegador debe ser la publicable, nunca una secreta.');
  }
  return { url, key };
}
