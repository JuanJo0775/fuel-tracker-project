# Fuel Tracker

Aplicación web personal para registrar tanqueos y consultar gasto de combustible y kilometraje.

Estado: registro e historial de tanqueos, también sin conexión. Se instala como app. Importa CSV y exporta CSV o JSON. Diseño en `docs/superpowers/specs/`.

## Tecnologías

React, Vite, Tailwind CSS, React Router, Supabase, Vitest, React Testing Library, ESLint y
Prettier.

## Uso

- **Registrar:** kilometraje, valor y fecha. Sin conexión queda «por enviar» y se envía solo.
- **Historial:** filtros, edición y borrado (requieren conexión).
- **Importar y exportar** (en Historial): CSV con fecha `DD/MM/AAAA` o `AAAA-MM-DD`, kilometraje y
  valor. Se revisa antes de guardar, los posibles duplicados quedan desmarcados y entra todo o nada.
  Exporta en CSV (`;`) y JSON solo esos tres datos.
- **Resumen:** indicadores históricos, análisis por mes con comparación y gráficos por
  periodo (6 o 12 meses recientes, o un año), con la tabla completa.
- **Ajustes:** apariencia, instalar o desinstalar la app, privacidad, contraseña y cierre de sesión.
- Al abrirla muestra el aviso de cookies y, después, sugiere instalarla (se puede posponer 14 días).
- Para entrar por primera vez se necesita conexión; quien ya entró puede registrar sin ella.
  Cerrar sesión borra la copia del dispositivo, incluidos los envíos pendientes.

### Instalar y usar sin conexión

La app se puede instalar desde el navegador (en iPhone: Compartir → «Añadir a pantalla de inicio»).
Tras abrirla una vez con conexión, sus archivos quedan guardados y abre sin señal. Cuando hay una
versión nueva, lo avisa y se actualiza al pulsar «Actualizar».

El icono instalado toma el color que tengas elegido al instalar; para cambiarlo, reinstala.

## Requisitos

Node 24 o posterior y npm.

## Instalación y ejecución

```bash
npm ci
npm run dev
```

La aplicación abre en la ruta `/fuel-tracker-project/` del servidor local.

## Pruebas y calidad

```bash
npm test
npm run lint
npm run format:check
```

## Compilación

```bash
npm run build     # genera dist/
npm run preview
```

## Variables de entorno

Copia `.env.example` a `.env`. Las variables `VITE_*` quedan visibles en el navegador: usa solo la
clave publicable. Para el despliegue, en GitHub se definen la URL como variable y la clave publicable como secreto (así no aparece en los registros)
(Settings → Secrets and variables → Actions).

## Supabase y migraciones

1. Crea un proyecto en Supabase.
2. En SQL Editor, ejecuta en orden los archivos de `supabase/migrations/`.
3. En Authentication → Sign In / Providers, desactiva el registro de usuarios nuevos.
4. En Authentication → URL Configuration, pon la URL del sitio y permite como redirección esa y
   `http://localhost:5173/fuel-tracker-project/`.
5. En Authentication → Users, crea tu usuario con confirmación automática.

El correo integrado de Supabase tiene límites y suele entregar solo a miembros de la organización.
El enlace de recuperación debe abrirse en el mismo navegador donde se pidió.

### Pausa del plan gratuito

El flujo `keepalive` hace cinco consultas cuatro veces al día. Supabase no garantiza que baste: si pausa el
proyecto, se reactiva desde su panel.

### Pruebas de seguridad

`npm run test:integration` comprueba las reglas de acceso. Corre en CI contra un Supabase temporal;
en local se omite. Nunca contra producción.

## Despliegue

Cada cambio en `main` ejecuta la CI y, si pasa, publica en
<https://juanjo0775.github.io/fuel-tracker-project/>.

## Ramas

`main` es producción y `dev` integra. Los cambios entran por pull request con la CI en verde.
