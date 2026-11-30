import { createClient } from '@supabase/supabase-js';

const TIMEOUT_MS = 20_000;

// Con mala señal una petición puede quedar colgada y detener la cola para siempre.
export const fetchWithTimeout =
  (ms) =>
  (input, init = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    init.signal?.addEventListener('abort', () => controller.abort());
    return fetch(input, { ...init, signal: controller.signal }).finally(() => clearTimeout(timer));
  };

// PKCE devuelve el código en la consulta de la URL y no choca con las rutas con '#'.
export const createSupabaseClient = ({ url, key }) =>
  createClient(url, key, {
    auth: { flowType: 'pkce' },
    global: { fetch: fetchWithTimeout(TIMEOUT_MS) },
  });
