# 0004. Vehículos como tabla propia, asignados por la base si faltan

- **Status:** accepted
- **Date:** 2026-12-12

## Context

La cuenta pasa de un vehículo implícito a varios. Hay datos en producción y apps instaladas que
pueden seguir en la versión anterior o tener envíos en cola sin vehículo.

## Decision

- Tabla `vehicles` con seguridad por filas y `tankings.vehicle_id` obligatorio, con clave compuesta
  `(vehicle_id, user_id)` para que no se use el de otra cuenta. Sin borrado en cascada.
- Un disparador asigna el vehículo más antiguo (o crea uno) cuando el tanqueo llega sin él.
- El historial se filtra en el proveedor de la interfaz; el dominio de cálculos no conoce vehículos.

## Alternatives

- **Nombre y placa en cada tanqueo:** no permite archivar ni renombrar sin reescribir registros.
- **Columna opcional sin disparador:** quedarían tanqueos sin dueño que ninguna vista mostraría.

## Consequences

Una app sin actualizar sigue guardando, pero muestra los vehículos mezclados. Lo que la base asigna
sola puede no ser el vehículo correcto si ya hay varios; se corrige editando el tanqueo.

## Reversibility

Moderada: quitar la columna pierde a qué vehículo pertenecía cada tanqueo. SQL en
`docs/operacion.md`.

## Links

`supabase/migrations/20261212000000_vehicles.sql`,
`docs/superpowers/specs/2026-12-12-vehiculos-design.md`.
