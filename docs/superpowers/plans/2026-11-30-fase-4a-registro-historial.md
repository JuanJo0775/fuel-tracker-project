# Fase 4a: registro, historial, apariencia y cola sin conexión. Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (modo nativo). TDD en lógica y comportamiento. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Registrar, consultar, corregir y borrar tanqueos desde celular y computador, con el diseño aprobado, registrando también sin conexión.

**Architecture:** `infrastructure` habla con Supabase e IndexedDB; `application` decide qué se envía y cuándo, con dependencias inyectadas; `features` solo presenta.

**Tech Stack:** nuevas: `lucide-react`, `@fontsource/barlow-semi-condensed`, `idb`; de desarrollo: `fake-indexeddb`.

**Spec:** `docs/superpowers/specs/` → `…-pwa-offline-design.md`, `…-diseno-visual.md`, `…-fuel-tracker-design.md`; SDD RF-02, RF-05, §12, §13, §18.

## Global Constraints

- Ninguna otra dependencia. La instalación como app y el *service worker* son la fase 4b.
- `domain` sin React ni Supabase; `application` sin React ni Supabase; las pantallas no consultan Supabase.
- Interfaz en español, COP sin decimales, fechas `DD/MM/AAAA`, sin emojis, sin amarillo.
- Colores `azul` (inicial), `turquesa`, `verde`, `violeta`, `magenta`, `rojo`; modos `auto` (inicial), `claro`, `oscuro`.
- Contraste de texto ≥ 4,5:1; zonas táctiles ≥ 44 px; escritorio desde 900 px.
- No se muestra éxito sin confirmación; un pendiente se anuncia como «por enviar».
- Datos de prueba inventados; las pruebas no tocan producción.
- Rama `fase-4a`, PR a `dev`. Commit y *push* autorizados al aprobar; fusionar y publicar, con OK.

## Review Focus

- Sin conexión y con el token vencido la app expulsa al acceso y no deja registrar (tarea 3).
- Un envío cuya respuesta se pierde se duplica o queda atascado: `id` repetido cuenta como enviado (tareas 2 y 3).
- Los pendientes de un usuario se envían con la sesión de otro (tarea 3).
- Más de 1.000 registros se cortan sin aviso (tarea 2).
- Doble toque en «Guardar» o dos sincronizaciones a la vez crean dos envíos (tareas 3 y 4).

---

### Task 1: Tema y estructura

**Files:** Create `src/styles/theme.css`, `src/features/appearance/{preferences.js,AppearanceProvider.jsx,AppearancePanel.jsx}`, `src/components/layout/AppShell.jsx`, `src/features/dashboard/SummaryPage.jsx` (apariencia, cerrar sesión y «Las estadísticas llegan pronto»); Modify `routes.jsx` (`#/`, `#/registrar`, `#/historial`); delete `HomePage.jsx`. Tests: `tests/unit/appearance.test.jsx`, `tests/unit/contrast.test.js`, `tests/unit/shell.test.jsx`.

**Produces:** `ACCENTS`, `MODES`, `readPreferences(storage)`, `savePreferences(storage, prefs)`; el tema se aplica con `data-color` y `data-modo` en `<html>`.

- [ ] Pruebas: valores iniciales; almacenamiento roto o con basura no rompe; elegir color y modo cambia los atributos y persiste; el contraste de texto y acento en las doce combinaciones (leído de `theme.css`) es ≥ 4,5; los tres enlaces marcan la ruta activa; navegación lateral por CSS desde 900 px.
- [ ] Rojo → implementar → verde → commit.

### Task 2: Repositorio de tanqueos

**Files:** Create `src/infrastructure/supabase/tankingRepository.js`; Test `tests/unit/infrastructure/tankingRepository.test.js`; Modify `tests/integration/rls.test.js` (el repositorio contra el Supabase temporal).

**Produces:** `createTankingRepository(client)`: `list(): Tanking[]` (páginas de 1000), `insert(tanking)`, `update(id, {date, odometer, amountCents})`, `remove(id)`. Errores `RepositoryError.code`: `conexion|sesion|duplicado|rechazado|desconocido` (`23505` → duplicado; `23514`/`22*` → rechazado; 401/403/`42501`/`PGRST301` → sesion; red, 429 y 5xx → conexion). `update` o `remove` que no afectan filas → rechazado.

- [ ] Pruebas: conversión de fila (`amount` ↔ centavos); 2.500 filas en tres páginas; cada error. Rojo → implementar → verde → commit.

### Task 3: Copia local, cola y sesión sin conexión

**Files:** Create `src/infrastructure/local/localStore.js`, `src/application/tankings/tankingService.js`; Modify `authRepository.js`; Tests en `tests/unit/application/` e `infrastructure/`.

**Produces:**
- `createLocalStore(name = 'fuel-tracker')`: `saveHistory`, `readHistory`, `putPending`, `listPending`, `deletePending`, `clearUser`; todo por `userId`.
- `createTankingService({repository, store, userId})`: `subscribe(listener)`, `load()`, `register(tanking): 'enviado'|'pendiente'|'atencion'`, `sync()`, `update`, `remove`, `correct(id, values)`, `discard(id)`. Estado: `{ phase: 'cargando'|'listo'|'error', history, pending: [{tanking, status: 'pendiente'|'atencion', reason?}], stale: boolean, needsSession: boolean }`.

- [ ] Pruebas: envío correcto actualiza historial y copia; sin red queda pendiente y sobrevive a recargar; `duplicado` cuenta como enviado; `rechazado` → atención con motivo y no bloquea los demás; `conexion` detiene y conserva el orden; `sesion` pausa; dos `sync` simultáneos envían una vez; orden del más antiguo; otro `userId` no ve ni envía; sin red `load` usa la copia y `stale: true`; sin red ni copia → `error`; editar o borrar sin red falla sin tocar nada.
- [ ] Sesión: comprobar en `auth-js` qué emite sin red con el token vencido y hacer que quien tenía sesión siga `con-sesion`; cerrar sesión sí la termina. Requisito del usuario: sin conexión se puede abrir y registrar al menos 12 horas después del último acceso (sin límite propio en la app). Pruebas de ambos casos.
- [ ] Rojo → implementar → verde → commit.

### Task 4: Registrar

**Files:** Create `src/features/tankings/{TankingsProvider.jsx,useTankings.js,Odometer.jsx,TankingForm.jsx,RegisterPage.jsx}`, `src/lib/formatters.js`; Test `tests/unit/register.test.jsx`.

**Produces:** `formatCop(cents)`, `formatDate(date)`, `formatKm(km)`; `TankingForm({initial, onSubmit, submitLabel})`. El proveedor llama `sync` al abrir, con `online`, al volver a la pestaña y cada 30 s con pendientes.

- [ ] Pruebas: errores junto a cada campo; fecha inicial hoy en Bogotá; el odómetro es un campo numérico etiquetado y los rodillos lo reflejan; tramo y avisos en vivo (menor, salto) sin bloquear: pide «Guardar de todos modos»; botón deshabilitado al enviar; mensajes distintos para enviado, por enviar y rechazado; limpiar; tras guardar el formulario queda limpio.
- [ ] Rojo → implementar → verde → commit.

### Task 5: Historial

**Files:** Create `src/features/history/{HistoryPage,RouteList,ConfirmDialog,EditDialog}.jsx`; Test `tests/unit/history.test.jsx`.

- [ ] Pruebas: cargando, vacío (invita a registrar), error con «Reintentar» y copia desactualizada con aviso; orden del más reciente; tramos válido, por enviar, inválido y excluido; pendientes fuera de los cálculos con nota; filtros por año y mes que no alteran las distancias; editar reutiliza `TankingForm` y recalcula; borrar pide confirmación; corregir y descartar un pendiente; editar y borrar deshabilitados sin conexión con explicación.
- [ ] Rojo → implementar → verde → commit.

### Task 6: Acceso y pendientes de fases anteriores

**Files:** pantallas de `features/auth`, `domain/shared/dates.js`, `domain/tankings/{validations,calculations}.js`.

- [ ] Acceso con el diseño, marca «FT» y ver contraseña.
- [ ] Cerrar sesión con pendientes avisa y pide confirmación; al confirmar borra la copia del usuario.
- [ ] Corregir, cada uno con su prueba: recargar durante la recuperación sigue en nueva contraseña; salir desde esa pantalla; el aviso del enlace no reaparece; error 5xx no dice «revisa tu internet»; `todayInBogota` con `formatToParts`; fechas anteriores a 2000 rechazadas; `consistencyWarnings` con edición y sin `createdAt`.

### Task 7: Cierre

- [ ] README y mapa; `verify --full`; capturas a 360 px y 1280 px en claro y oscuro con datos inventados.
- [ ] Revisión independiente, correcciones, PR a `dev` y CI en verde.
- [ ] Con OK: publicar; el usuario prueba en celular y computador, incluido registrar en modo avión.
