# Operación

Cómo está montado el servicio y qué hacer cuando algo cambia o falla. Nada de esto contiene claves
ni datos reales: los valores secretos viven solo en Supabase y en GitHub.

## Piezas

| Pieza | Dónde | Quién la administra |
| --- | --- | --- |
| Sitio estático | GitHub Pages, desde `main` | GitHub Actions (`deploy.yml`) |
| Base de datos y acceso | Un proyecto de Supabase, plan gratuito | Dueño de la cuenta de Supabase |
| Usuario de la app | Supabase → Authentication → Users | Se crea a mano; el registro público está cerrado |
| Vigilante 1 | GitHub Actions (`keepalive.yml`) | Automático |
| Vigilante 2 | Un trabajo en cron-job.org | Cuenta del dueño del proyecto |

El proyecto de Supabase es único: la app publicada y el desarrollo local usan la misma base. Las
pruebas automáticas nunca la tocan.

## Secretos y variables

| Nombre | Tipo | Contenido |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Variable del repositorio | `https://<proyecto>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | **Secreto** del repositorio | Clave publicable (`sb_publishable_…`) |

Reglas:

- Nunca la contraseña de la base, la clave `service_role` ni una clave `sb_secret_…`.
- El despliegue se detiene si la clave no empieza por `sb_publishable_`, y la app no arranca con otra.
- Para cambiar la clave: Settings → Secrets and variables → Actions, y vuelve a ejecutar el flujo
  `Deploy` desde la pestaña Actions.
- Un valor mal puesto en una variable (no secreto) aparece en los registros públicos de Actions.
  Si pasa: cambia la contraseña de la base, borra los registros de esas ejecuciones y corrige.

## Base de datos

- El esquema está en `supabase/migrations/`; se aplica en orden en el SQL Editor.
- Las tablas `tankings` y `vehicles` tienen seguridad por filas: cada usuario solo ve y cambia lo suyo; `anon` no
  tiene permisos sobre ellas. La función `keepalive()` solo devuelve `ok` y es lo único que `anon`
  puede ejecutar.
- Cambiar el esquema: nueva migración en el repositorio y aplicarla en producción **a mano**, tras
  revisar que las pruebas de seguridad pasan en CI.

### Vehículos (migración 20261212000000)

Antes de aplicarla, copia de los tanqueos fuera del esquema expuesto:

```sql
create schema if not exists respaldo;
create table respaldo.tankings_20261212 as table public.tankings;
```

Reversa (deja los tanqueos como estaban; primero hay que volver a la app anterior):

```sql
drop trigger tankings_assign_vehicle on public.tankings;
drop function public.assign_vehicle();
alter table public.tankings drop column vehicle_id;
drop table public.vehicles;
```

Cuando la versión nueva lleve un tiempo sin problemas: `drop schema respaldo cascade;`.

## Mantener activo el proyecto gratuito

Supabase pausa los proyectos gratuitos con poca actividad en una semana. Dos vigilantes, para que no
dependa de uno solo:

1. **GitHub Actions** (`.github/workflows/keepalive.yml`): cinco consultas a `keepalive()` cuatro
   veces al día. Si falla, GitHub avisa por correo. GitHub desactiva las tareas programadas de un
   repositorio público sin actividad en 60 días; el flujo intenta reactivarse, sin garantía.
2. **cron-job.org**: una llamada `POST` a `…/rest/v1/rpc/keepalive` cada 6 horas con los
   encabezados `apikey` (la clave publicable) y `Content-Type: application/json`, y cuerpo `{}`.
   Avisa por correo si falla o se desactiva.

Nada de esto lo garantiza Supabase. Comprobaciones:

- Pestaña Actions → `Keepalive`: deben verse ejecuciones `schedule` además de las manuales.
- Panel de cron-job.org: historial del trabajo.
- Supabase envía un correo una semana antes de pausar, a la cuenta de la organización.

**Si se pausa:** Supabase → el proyecto → Restore. La app seguirá abriendo con la copia del
dispositivo y guardará los tanqueos nuevos en la cola. Alternativa si se repite: pasar a Neon (el
acceso a datos está aislado en `src/infrastructure/`; ver ADR 0003).

## Cambiar de contraseña o de usuario

- La recuperación llega por correo; el enlace debe abrirse **en el mismo navegador** que lo pidió. El
  correo integrado de Supabase suele entregar solo a miembros de la organización.
- Desde Ajustes → Cambiar contraseña, con sesión iniciada.
- Un usuario nuevo se crea en Supabase → Authentication → Users con confirmación automática; la
  contraseña la escribe quien lo crea y no se guarda en ningún archivo.

## Publicar

1. Rama desde `dev`, cambios con pruebas, `npm test && npm run lint && npm run build`.
2. Pull request a `dev`; la CI debe pasar (incluye las pruebas de seguridad).
3. Pull request de `dev` a `main`: despliega solo.
4. Comprobar el sitio, `manifest.webmanifest`, `sw.js` y que el JavaScript contiene solo la clave
   publicable.

## Cuando una versión nueva no aparece

La app instalada avisa «Hay una versión nueva» y se actualiza al pulsar **Actualizar**. Si una
pestaña vieja pierde los archivos de los gráficos, ofrece «Recargar».

## Importar el historial

Ajustes de Excel: fechas como día/mes/año. La app lee siempre `D/M/AAAA` como día primero. Los
archivos con datos reales se guardan **fuera del repositorio** (que es público).

## Pendientes de verificación

- Ejecuciones automáticas de `Keepalive` y del trabajo de cron-job.org (revisar el 2026-12-14 que el
  proyecto de Supabase sigue activo).
- Instalación con color y exportación en iPhone, en un equipo real.

## Revisar tamaños de pantalla y de letra

Antes de publicar un cambio de interfaz, comprueba con datos inventados que ninguna pantalla se
desborde: anchos de 280 a 430 px, horizontal, 768, 900, 1280, 1366, 1536, 1920 y 2560 px, y varios
con la letra base del navegador en 20, 24 y 28 px. La causa habitual de una deformación es una
columna de rejilla sin `grid-cols-1` o un elemento que no puede encogerse (`min-w-0`).
