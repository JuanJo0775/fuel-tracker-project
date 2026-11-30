import { createClient } from '@supabase/supabase-js';

// PKCE devuelve el código en la consulta de la URL y no choca con las rutas con '#'.
export const createSupabaseClient = ({ url, key }) =>
  createClient(url, key, { auth: { flowType: 'pkce' } });
