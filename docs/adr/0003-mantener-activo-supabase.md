# 0003. Dos vigilantes contra la pausa del plan gratuito

- **Status:** accepted
- **Date:** 2026-12-01
- **Complementa:** 0001

## Context

El plan gratuito de Supabase pausa los proyectos con poca actividad en una semana. Su documentación
dice que unas pocas consultas al día suelen bastar, sin garantizarlo. GitHub, por su parte, desactiva
las tareas programadas de un repositorio público sin actividad en 60 días, y no documenta si
reactivarlas reinicia ese plazo. Una pausa deja la app sin datos nuevos hasta restaurarla a mano.

## Decision

Dos vigilantes independientes, ambos llamando a la función `keepalive()` (que no lee tablas y es lo
único que `anon` puede ejecutar):

1. GitHub Actions, cinco consultas cuatro veces al día, con reactivación de la tarea en cada
   ejecución.
2. Un trabajo externo en cron-job.org, cada 6 horas, con aviso por correo si falla.

Se verifica el 2026-12-14. Si se pausa, se restaura desde el panel.

## Alternatives

- **Una sola tarea cada dos días (primera versión):** insuficiente según la documentación de Supabase.
- **Commit periódico para mantener activo el repositorio:** `main` está protegida y no se sabe si
  cuenta como actividad en otra rama.
- **Plan de pago de Supabase:** única garantía oficial; unos 25 USD al mes.
- **Neon:** se suspende y despierta solo, pero obligaba a rehacer autenticación y seguridad con
  funciones más nuevas y sin verificar.

## Consequences

Dependemos de un servicio externo gratuito y de que la clave publicable esté en su configuración
(es pública por diseño). La pausa sigue siendo posible; el costo de que ocurra es bajo y conocido.

## Reversibility

Alta: borrar el trabajo externo y el flujo. El acceso a datos está aislado en
`src/infrastructure/`, así que migrar de proveedor no toca el dominio.

## Links

`.github/workflows/keepalive.yml`, `docs/operacion.md`.
