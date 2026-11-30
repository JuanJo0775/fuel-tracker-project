# Fase 2: Supabase, seguridad y autenticación. Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (modo nativo, elegido por el usuario). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Entrar, salir y recuperar la contraseña en el sitio publicado, con la tabla `tankings` protegida por RLS probada en CI y el proyecto mantenido activo.

**Architecture:** Migración SQL versionada. Solo `src/infrastructure/supabase` conoce el cliente; la interfaz usa un repositorio de autenticación inyectado, sustituible en pruebas.

**Tech Stack:** `@supabase/supabase-js` 2, `react-router` 8, Supabase CLI 3 (solo en CI).

**Spec:** `docs/superpowers/specs/2026-11-30-fuel-tracker-design.md` (§2, §6, §8, §11); SDD RF-01, §10, §11.

## Global Constraints

- Dependencias nuevas, y ninguna otra: `@supabase/supabase-js`, `react-router`.
- En el navegador solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (clave publicable). Nunca `service_role` ni `sb_secret_`.
- Sin registro público ni administración de usuarios. Sesión con los mecanismos de Supabase, flujo PKCE.
- Rutas con `#`: `#/entrar`, `#/recuperar`, `#/nueva-clave`, `#/`. Interfaz en español.
- Las pruebas nunca usan el proyecto de producción.
- El chequeo obligatorio sigue llamándose `check`.
- Trabajo en la rama `fase-2`; PR a `dev` y luego `dev` a `main`. Commit y *push* de la rama: autorizados al aprobar este plan. Fusionar, escribir en producción y cambiar GitHub o Supabase: con OK.
- El agente no lee ni escribe `.env`.

## Review Focus

- El evento de recuperación se emite antes de que la interfaz escuche y el usuario acaba en el inicio sin cambiar la clave: el repositorio escucha desde que se crea (tarea 4).
- Faltan las variables en la compilación y el sitio queda en blanco: mensaje de configuración visible (tarea 3) y despliegue que falla si faltan (tarea 5).
- Una sesión caducada o cerrada en otra pestaña deja visible una pantalla privada: `RequireAuth` reacciona al cambio (tarea 4).
- Sin conexión, el inicio de sesión dice «credenciales incorrectas»: errores distinguidos (tarea 3).
- Un usuario reasigna un registro suyo a otro `user_id` al actualizar: `with check` y su prueba (tareas 1 y 2).

---

### Task 1: Migración

**Files:** Create `supabase/config.toml` (mínimo: `project_id`, `[auth] enable_signup = false`), `supabase/migrations/20261130000000_tankings.sql`.

**Interfaces:** Produces: tabla `public.tankings(id uuid, user_id uuid, date date, odometer bigint, amount numeric(12,2), created_at, updated_at)`; función `public.keepalive() returns text`.

- [ ] **Step 1: Escribir la migración**

```sql
create table public.tankings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  odometer bigint not null check (odometer >= 0),
  amount numeric(12,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tankings_user_date_idx on public.tankings (user_id, date);

create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger tankings_updated_at before update on public.tankings
  for each row execute function public.set_updated_at();

alter table public.tankings enable row level security;
revoke all on public.tankings from anon, authenticated;
grant select, insert, update, delete on public.tankings to authenticated;
create policy tankings_select on public.tankings for select to authenticated using ((select auth.uid()) = user_id);
create policy tankings_insert on public.tankings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy tankings_update on public.tankings for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy tankings_delete on public.tankings for delete to authenticated using ((select auth.uid()) = user_id);

create function public.keepalive() returns text language sql stable set search_path = '' as $$ select 'ok'::text $$;
revoke all on function public.keepalive() from public;
grant execute on function public.keepalive() to anon;
```

La fecha futura se valida en el dominio (fase 3): depende de la zona horaria.

- [ ] **Step 2:** Se verifica en la tarea 2; commit conjunto.

### Task 2: Pruebas de RLS en CI

**Files:** Create `tests/integration/rls.test.js`; Modify `.github/workflows/ci.yml`, `package.json` (`test:integration`), `vite.config.js` (`npm test` excluye `tests/integration`).

**Interfaces:** Consumes: tarea 1; variables `SUPABASE_TEST_URL`, `SUPABASE_TEST_ANON_KEY`, `SUPABASE_TEST_SERVICE_KEY`.

- [ ] **Step 1: Pruebas** (entorno `node`; se omiten con `describe.skipIf` sin las variables; **fallan** si hay `CI` y faltan; abortan si la URL no es `127.0.0.1` o `localhost`). Con la clave de servicio crean dos usuarios A y B con contraseñas aleatorias. Casos, con nombre en español:
  - A inserta y lee su registro.
  - B no lo ve (`select` devuelve `[]`).
  - B no puede insertar con `user_id` de A (error `42501`).
  - B actualiza y borra el de A: 0 filas, y A lo sigue viendo sin cambios.
  - A no puede reasignar su registro a B (error `42501`).
  - Anónimo: `select`, `insert`, `update`, `delete` dan error.
  - Anónimo: `rpc('keepalive')` devuelve `ok`.
  - `odometer: -1` y `amount: 0` dan error `23514`.
  - Registrarse (`signUp`) da error.
- [ ] **Step 2: CI**, dentro del trabajo `check`, tras la compilación: `supabase/setup-cli@v3.2.0` (`version: 3.4.0`), `supabase start` sin servicios innecesarios, exportar las tres variables desde `supabase status -o env` a `$GITHUB_ENV`, `npm run test:integration`.
- [ ] **Step 3:** `npm test` en local en verde y `npm run test:integration` con las pruebas omitidas.
- [ ] **Step 4:** Commit, *push* de `fase-2` y PR a `dev`. Esperado: `check` en verde con las pruebas **ejecutadas** (revisar el registro, no solo el color). Para ver el rojo: la primera subida lleva la prueba sin la migración y debe fallar.

### Task 3: Cliente y repositorio de autenticación

**Files:** Create `src/infrastructure/supabase/{config,client,authRepository}.js`; Test `tests/unit/infrastructure/{config,authRepository}.test.js`.

**Interfaces — Produces:**
- `readConfig(env): {url, key}`; lanza `ConfigError` si falta alguna, o si la clave empieza por `sb_secret_` o es un JWT con rol `service_role`.
- `createSupabaseClient({url, key})` con `flowType: 'pkce'`.
- `createAuthRepository(client)`: `subscribe(listener: (state) => void): () => void`, `signIn(email, password)`, `signOut()`, `requestPasswordReset(email, redirectTo)`, `updatePassword(password)`. `state = {status: 'cargando'|'sin-sesion'|'con-sesion'|'recuperacion', session}`. Las operaciones rechazan con `AuthError` de `code: 'credenciales'|'conexion'|'limite'|'desconocido'`.

- [ ] **Step 1: Pruebas que fallan:** configuración (falta, secreta, válida); estado inicial `cargando`; un oyente tardío recibe el último estado, incluido `recuperacion` emitido antes de suscribirse; `invalid_credentials` → `credenciales`; fallo de red → `conexion`; 429 → `limite`; `updatePassword` correcto pasa a `con-sesion`.
- [ ] **Step 2:** Ver el fallo, implementar con un cliente falso en las pruebas, `npm test` en verde, commit.

### Task 4: Pantallas de autenticación

**Files:** Create `src/features/auth/{AuthProvider,RequireAuth,LoginPage,ForgotPasswordPage,NewPasswordPage}.jsx`, `src/features/auth/messages.js`, `src/app/routes.jsx`; Modify `src/app/App.jsx` (`App({ repository })`), `src/main.jsx` (crea el repositorio; con `ConfigError` muestra «La aplicación no está configurada.»); Test `tests/unit/auth.test.jsx`; Modify `tests/unit/App.test.jsx`.

**Interfaces:** Consumes: tarea 3. Produces: `useAuth(): {status, session, repository}`.

- [ ] **Step 1: Pruebas que fallan** (repositorio falso): cargando no muestra login ni contenido; sin sesión, `#/` lleva a `#/entrar`; envío correcto muestra el contenido y «Cerrar sesión»; campos vacíos muestran validación sin llamar; el botón se deshabilita mientras envía; mensajes distintos para `credenciales`, `conexion`, `limite`; al pasar a `sin-sesion` desaparece lo privado; recuperar siempre responde «Si el correo está registrado, recibirás un enlace.»; `recuperacion` lleva a `#/nueva-clave`; nueva clave exige 8 caracteres y confirmación igual; no existe enlace de registro.
- [ ] **Step 2:** Ver el fallo, implementar (`HashRouter`; `redirectTo = new URL(import.meta.env.BASE_URL, window.location.origin).href`; formularios con `label`, móvil primero, estilo sobrio: el definitivo es de la fase 4), `npm test`, `lint`, `format:check`, `build` en verde, commit.

### Task 5: Keepalive, despliegue y documentación

**Files:** Create `.github/workflows/keepalive.yml`; Modify `.github/workflows/deploy.yml`, `README.md`, `.env.example` si cambia algo.

- [ ] **Step 1: `keepalive.yml`:** `schedule: '17 11 */2 * *'` y `workflow_dispatch`; `permissions: actions: write`; `curl --fail-with-body --retry 3` POST a `$URL/rest/v1/rpc/keepalive` con cabecera `apikey`, exigiendo `"ok"`; después, `gh api -X PUT repos/${{ github.repository }}/actions/workflows/keepalive.yml/enable`.
- [ ] **Step 2: `deploy.yml`:** en `build`, un paso que falla si `vars.VITE_SUPABASE_URL` o `vars.VITE_SUPABASE_ANON_KEY` están vacías, y las pasa como `env` a `npm run build`.
- [ ] **Step 3: README:** crear el proyecto, aplicar migraciones (SQL Editor, en orden), desactivar registro, crear usuario, URL permitidas, variables locales y de GitHub, pausa y reactivación, límites del correo.
- [ ] **Step 4:** Verificar, commit, *push*; `check` en verde.

### Task 6: Producción (cada paso con OK)

- [ ] **Step 1:** Revisión independiente de la rama (un revisor) y correcciones.
- [ ] **Step 2:** Variables en GitHub: las publica el usuario (hoy no hay ninguna). Comprobar nombres con `gh variable list`.
- [ ] **Step 3:** Aplicar la migración en el SQL Editor de `fuel-tracker` (nunca en el otro proyecto). Comprobar RLS activo y las cuatro políticas.
- [ ] **Step 4:** Fusionar `fase-2` → `dev` → `main`; despliegue en verde.
- [ ] **Step 5:** Ejecutar `keepalive` a mano: éxito.
- [ ] **Step 6:** El usuario prueba en el sitio: entrar, recargar, salir, recuperar contraseña. Anotar si el correo llega.
- [ ] **Step 7:** Dejar anotada la revisión del keepalive para el 2026-12-14; `verify --full`; comprobar que no quedan procesos.
