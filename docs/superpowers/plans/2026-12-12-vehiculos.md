# Varios vehículos: plan

> Ejecución nativa (ya elegida), con una revisión independiente de la rama al final.

**Goal:** varios vehículos por cuenta, con archivo, y cifras separadas por vehículo.

**Architecture:** tabla `vehicles` y `tankings.vehicle_id`. El proveedor de tanqueos entrega el
historial ya filtrado por el vehículo elegido; el dominio de cálculos no cambia.

**Spec:** `docs/superpowers/specs/2026-12-12-vehiculos-design.md`

## Global Constraints

Sin dependencias nuevas. Español. Ningún dato real en el repositorio. `format:check`, `lint`, `test`
y `build` en verde.

## Review Focus

1. Envío en cola o copia local sin vehículo (versión vieja): no se pierde ni desaparece de la vista.
2. Cambiar de vehículo con el formulario abierto: no se guarda en el que no es.
3. Lista de vehículos desconocida (sin conexión, primer arranque): registrar sigue funcionando.
4. Vehículo de otra cuenta: la base lo rechaza.
5. Archivar el elegido o todos: la app no queda sin salida.

## Tasks

### 1. Base de datos
`supabase/migrations/20261212000000_vehicles.sql`, casos en `tests/integration/rls.test.js`
(aislamiento, tanqueo con vehículo ajeno rechazado, sin vehículo se asigna, no se borra con
tanqueos). Solo corren en CI.

### 2. Dominio
- `domain/vehicles/vehicles.js`: `normalizePlate(text)`, `validateVehicle(values, {today}) ->
  {value, errors}`, `activeVehicles(list)`, `chooseVehicle(list, {remembered, viewing}) -> vehicle|null`,
  `vehicleIdOf(tanking, list)` (sin `vehicleId` = el más antiguo).
- `domain/export/serialize.js`: `toJson(list, vehicle)`, `exportName(ext, today, plate)`.
- Prueba: `tests/unit/domain/vehicles.test.js`.

### 3. Datos y servicio
- `infrastructure/supabase/query.js` (errores compartidos), `vehicleRepository.js`
  (`list`, `insert(v, userId)`, `update(id, v)`, `remove(id)`); `vehicleId` en `tankingRepository`.
- `localStore`: versión 2 con almacén `vehicles` (`saveVehicles`, `readVehicles`).
- `tankingService({ vehicles })`: estado `vehicles` (`null` = desconocido), `saveVehicle(v)`,
  `setArchived(id, bool)`, `removeVehicle(id)` (error `pendientes` si tiene envíos).
- Pruebas: `tankingService.test.js`, repositorio.

### 4. Pantallas
- `TankingsProvider`: `history`, `pending` (filtrados), `queue` (todos), `vehicles`, `vehicle`,
  `choose(id)`, `idOf(tanking)`; recuerda en `localStorage` `fuel-tracker:vehiculo:<userId>`.
- `features/vehicles/`: `VehicleForm`, `VehicleGate` (primero, elegir, barra para cambiar,
  archivado sin registrar ni importar), `VehiclesPage` en `/ajustes/vehiculos`.
- Editar permite cambiar de vehículo; importar y exportar usan el elegido.
- Importar acepta JSON: `readJson` en `infrastructure/files/csv.js` devuelve la misma forma que el CSV.
- Prueba: `tests/unit/vehicles.test.jsx`, `importExport/import.test.js`.

### 5. Cierre
README, `docs/README.md`, `docs/operacion.md` (migración y reversa), ADR 0004, mapa y glosario,
revisión de tamaños, revisión independiente, PR a `dev`, copia y migración en producción (con OK),
PR a `main`.
