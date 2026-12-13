export class RepositoryError extends Error {
  constructor(code, cause) {
    super(code, { cause });
    this.code = code;
  }
}

function errorCode(error, status) {
  if (error.code === '23505') return 'duplicado';
  if (/^2[23]/.test(error.code ?? '')) return 'rechazado';
  if (status === 401 || status === 403 || ['42501', 'PGRST301'].includes(error.code)) {
    return 'sesion';
  }
  if (!status || status === 429 || status >= 500) return 'conexion';
  return 'desconocido';
}

export async function run(query) {
  let result;
  try {
    result = await query;
  } catch (error) {
    throw new RepositoryError('conexion', error);
  }
  if (result.error) {
    throw new RepositoryError(errorCode(result.error, result.status), result.error);
  }
  return result.data;
}

export function single(rows) {
  // Sin filas: el registro ya no existe o no es del usuario.
  if (!rows?.length) throw new RepositoryError('rechazado');
  return rows[0];
}
