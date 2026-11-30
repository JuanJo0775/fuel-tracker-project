const messages = {
  credenciales: 'Correo o contraseña incorrectos.',
  conexion: 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.',
  limite: 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
  clave: 'Esa contraseña no se acepta. Usa una distinta y más larga.',
  servidor: 'El servidor no responde. Si persiste, revisa que el proyecto de Supabase esté activo.',
  desconocido: 'No se pudo completar la operación. Inténtalo de nuevo.',
};

export const errorMessage = (error) => messages[error?.code] ?? messages.desconocido;
