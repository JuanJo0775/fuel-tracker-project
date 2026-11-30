# Fase 3: dominio y cálculos. Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (modo nativo). TDD en cada tarea. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reglas de tanqueos (validación, intervalos, indicadores y comparaciones) probadas sin React ni Supabase.

**Architecture:** Funciones puras en `src/domain`. Reciben datos y la fecha de hoy; no leen reloj, red ni interfaz salvo `todayInBogota`.

**Tech Stack:** JavaScript, Vitest. Sin dependencias nuevas.

**Spec:** `docs/superpowers/specs/2026-11-30-fuel-tracker-design.md` §5; SDD §9, RF-02 a RF-04, §15.2.

## Global Constraints

- `src/domain` no importa React, Supabase ni nada de `src/infrastructure`.
- Dinero en centavos enteros; fechas como texto `YYYY-MM-DD`; zona `America/Bogota`.
- Ausencia de datos es `null`, nunca `0`.
- Datos de prueba inventados.
- Rama `fase-3`, PR a `dev`. Commit y *push* autorizados al aprobar; fusionar, con OK.
- Tipo `Tanking`: `{ id, date, odometer, amountCents, createdAt }`.

## Review Focus

- `180.000` leído como 180 pesos, o `180.5` aceptado en silencio: solo `.` de miles y `,` decimal (tarea 1).
- El día cambia por UTC al calcular «hoy» o el mes (tarea 1).
- Un kilometraje mal digitado infla el intervalo siguiente sin señal: marca de salto grande (tarea 3).
- Meses sin actividad o un solo registro producen ceros o `NaN` (tarea 4).
- Dos registros el mismo día cambian de orden entre cargas (tarea 3).

---

### Task 1: Fechas y dinero

**Files:** Create `src/domain/shared/{dates,money}.js`; Test `tests/unit/domain/{dates,money}.test.js`.

**Interfaces — Produces:** `isValidDate(text): boolean`, `todayInBogota(now = new Date()): string`, `daysBetween(from, to): number`, `monthOf(date): 'YYYY-MM'`, `previousMonth(month): string`; `parseAmount(text): number|null` (centavos), `centsFromDecimal(value): number`, `decimalFromCents(cents): number`.

- [ ] **Step 1: Pruebas:** `2026-02-29` inválida y `2028-02-29` válida; `todayInBogota(new Date('2026-03-01T03:00:00Z'))` es `2026-02-28`; `daysBetween('2026-01-31','2026-02-02')` es 2; `previousMonth('2026-01')` es `2025-12`; `parseAmount` de `150000`, `150.000` y `150.000,50` da 15000000, 15000000 y 15000050; `180.5`, `1,000.00`, `abc`, `''`, `-5` dan `null`; `centsFromDecimal(0.1 + 0.2)` es 30.
- [ ] **Step 2:** Ver el fallo, implementar, verde, commit.

### Task 2: Validación

**Files:** Create `src/domain/tankings/validations.js`; Test `tests/unit/domain/validations.test.js`.

**Interfaces — Produces:** `validateTanking({date, odometer, amount}, {today}): { value: {date, odometer, amountCents} | null, errors: {date?, odometer?, amount?} }` (entradas de texto). Máximo `amountCents`: 999999999999.

- [ ] **Step 1: Pruebas:** válido; cada campo vacío con su mensaje; fecha inválida y futura rechazadas, hoy aceptado; odómetro `-1`, `12,5` y `abc` rechazados, `0` y `29.390` aceptados; importe `0` y excesivo rechazados; los valores válidos no se alteran. Mensajes en español que digan cómo corregir.
- [ ] **Step 2:** Ver el fallo, implementar, verde, commit.

### Task 3: Orden, intervalos y avisos

**Files:** Create `src/domain/tankings/calculations.js`; Test `tests/unit/domain/calculations.test.js`.

**Interfaces — Produces:** `BIG_JUMP_KM = 2000`; `sortTankings(list)` (fecha, odómetro, `createdAt`; no muta); `withIntervals(list)`: cada registro más `{ distanceKm: number|null, interval: 'primero'|'valido'|'invalido', bigJump: boolean, sameDate: boolean, previousDate: string|null }`; `consistencyWarnings(candidate, others): ('menor-que-anterior'|'mayor-que-siguiente'|'salto-grande')[]` (ignora en `others` el mismo `id`).

- [ ] **Step 1: Pruebas:** ejemplo del SDD §9.2 (—, 250, 320); lista vacía y de un registro; disminución → `invalido` y `distanceKm: null`, el siguiente se mide desde el registro anterior real; mismo kilometraje → 0 válido; salto de 2000 no marca y 2001 sí; misma fecha ordenada y señalada; entrada desordenada; cada aviso, ninguno, y edición de un registro existente.
- [ ] **Step 2:** Ver el fallo, implementar, verde, commit.

### Task 4: Indicadores, meses y comparaciones

**Files:** Create `src/domain/tankings/statistics.js`; Test `tests/unit/domain/statistics.test.js`.

**Interfaces — Consumes:** `withIntervals`, `monthOf`, `daysBetween`. **Produces:**
- `summarize(list)`: `{ count, totalCents, firstOdometer, lastOdometer, distanceKm, avgPerTankingCents, avgMonthlyCents, avgMonthlyKm, costPerKmCents }`.
- `monthlyStats(list)`: ascendente, solo meses con tanqueos: `{ month, count, totalCents, avgPerTankingCents, distanceKm, costPerKmCents, kmPerDay }`.
- `compare(current, previous)`: `{ absolute: number|null, percent: number|null }`.

Reglas: km del mes = intervalos válidos que cierran en él. Gasto por km = importes de los tanqueos que cierran intervalos válidos / sus km; `null` si suman 0. `kmPerDay` = km del mes / días entre `previousDate` del primer intervalo válido del mes y la fecha del último; `null` con 0 días. Promedio mensual de gasto: meses con tanqueos; de km: meses con `distanceKm` no nulo. Promedios en centavos redondeados.

- [ ] **Step 1: Pruebas** con un juego inventado de varios meses que incluya un mes vacío, un intervalo que cruza meses, uno inválido y un solo registro: historial vacío (todo `null`, `count` 0, `totalCents` 0); el primer importe cuenta en el total y no en el gasto por km; el mes vacío no aparece ni baja promedios; `compare(120, 100)` → `{20, 20}`; base 0 → `percent: null`; cualquier `null` → ambos `null`.
- [ ] **Step 2:** Ver el fallo, implementar, verde, commit.

### Task 5: Cierre

- [ ] **Step 1:** Comprobar que `src/domain` no importa React ni Supabase; `verify --full`.
- [ ] **Step 2:** *Push*, PR a `dev`, CI en verde, una revisión independiente y correcciones. Fusionar con OK.
