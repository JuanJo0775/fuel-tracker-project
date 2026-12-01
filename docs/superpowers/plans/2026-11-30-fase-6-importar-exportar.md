# Fase 6: importar y exportar. Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (modo nativo). TDD. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cargar un historial desde CSV revisándolo antes, y descargar respaldos en CSV y JSON.

**Architecture:** Interpretación y duplicados en `domain`; inserción única en `infrastructure` y `application`; pasos de pantalla dentro de Historial.

**Tech Stack:** nueva: `papaparse`.

**Spec:** `docs/superpowers/specs/2026-11-30-fuel-tracker-design.md` §7; SDD RF-07, RF-08, §14.

## Global Constraints

- Fechas `AAAA-MM-DD` o `DD/MM/AAAA`; cualquier otra, o sin año, se rechaza con explicación.
- Kilometraje y valor con las reglas de `validateTanking` (`.` de miles, `,` decimal; `$` y espacios se ignoran).
- Posible duplicado: misma fecha, kilometraje y valor, contra lo guardado (incluidos pendientes) o dentro del archivo. Queda desmarcado y el usuario decide.
- Lo confirmado entra en una sola operación: completo o nada. Nunca se borra ni reemplaza.
- Importar requiere conexión. Máximo 5.000 filas por archivo.
- Se exporta solo fecha, kilometraje y valor; nada de sesión ni identificadores de usuario.
- Datos reales nunca al repositorio. Rama `fase-6`; fusionar, publicar y borrar datos, con OK.

## Review Focus

- Un archivo exportado desde la app no se puede volver a importar (tarea 2: ida y vuelta).
- Excel en español guarda con `;`, BOM o fechas `D/M/AAAA` (tareas 1 y 2).
- Doble confirmación o respuesta perdida duplican la importación: los `id` se generan al previsualizar (tarea 3).
- Un archivo vacío, sin encabezados o que no es CSV rompe la pantalla (tarea 4).
- Importar mientras hay pendientes no detecta sus duplicados (tarea 1).

---

- [ ] **Tarea 1 — Interpretar** (`src/domain/import/{columns,rows}.js`): `guessColumns(headers): {date, odometer, amount}` (índice o `null`; sinónimos fecha, kilometraje/odómetro/km, valor/importe/total); `parseDate(text)` (admite día y mes de un dígito); `reviewRows(rows, mapping, {existing, today}): {line, value|null, errors, duplicate: 'guardado'|'archivo'|null}[]`. Pruebas de cada formato, rechazo y duplicado.
- [ ] **Tarea 2 — Exportar** (`src/domain/export/serialize.js`): `toCsv(list)` (`;`, BOM, `Fecha;Kilometraje;Valor`, fecha `AAAA-MM-DD`, decimales con `,`), `toJson(list)`, `exportName(ext, today)`. Prueba de ida y vuelta con `reviewRows`.
- [ ] **Tarea 3 — Guardar**: `insertMany(tankings, userId)` en el repositorio (una petición; mismos códigos de error) y `service.importMany(values)` que actualiza historial y copia; `duplicado` en un reintento se confirma releyendo. Prueba unitaria y en CI contra Supabase (una fila inválida: no entra ninguna).
- [ ] **Tarea 4 — Pantallas** (`src/features/import-export/`): en Historial, «Importar» y «Exportar» (CSV, JSON); ruta `#/historial/importar` con archivo → columnas → vista previa (aceptados, rechazados con motivo, duplicados desmarcados) → confirmar → resumen. Estados de lectura, envío, éxito y error; deshabilitado sin conexión.
- [ ] **Tarea 5 — Cierre**: README, capturas, `verify --full`, revisión independiente, PR, y publicar con OK.
- [ ] **Tarea 6 — Historial real** (con el usuario): convertir sus notas a CSV fuera del repositorio; confirmar los años; borrar los datos de prueba con su confirmación; importa el usuario y revisa.
