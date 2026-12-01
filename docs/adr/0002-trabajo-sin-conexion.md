# 0002. App instalable con copia local y cola de envíos

- **Status:** accepted
- **Date:** 2026-12-01

## Context

Se registra un tanqueo en la estación, a veces sin señal. La fuente de verdad debe seguir siendo
Supabase (SDD RNF-01), y no se pueden duplicar ni perder registros.

## Decision

- PWA con `vite-plugin-pwa`: solo se guardan los archivos de la app; las respuestas de Supabase no
  pasan por el *service worker*. Actualización con aviso, nunca automática.
- Copia del historial y cola de envíos en IndexedDB, separadas por usuario. Cerrar sesión las borra.
- Registrar siempre entra a la cola. El identificador lo genera el formulario; un identificador
  repetido cuenta como ya enviado y se igualan sus valores. Se envía de a uno, del más antiguo.
- Quien ya entró puede abrir y registrar sin conexión aunque el token haya vencido: se recuerda el
  usuario y se confía en que Supabase revoque la sesión si corresponde.
- Los pendientes se ven en el historial pero no cuentan en las cifras. Editar y borrar requieren
  conexión.
- Importar es una sola petición (todo o nada) y exige conexión.

## Alternatives

- **Registrar solo con conexión:** más simple, inútil en la estación.
- **Editar y borrar también sin conexión:** exige resolver conflictos entre dispositivos; no se
  justifica con un solo usuario.
- **Background Sync:** no está disponible en iOS; se sincroniza al abrir, al recuperar la señal y
  cada 30 s mientras haya pendientes.

## Consequences

Con la app cerrada no se envía nada. iOS puede borrar los datos de una web no instalada que no se
use en semanas. Hay dos copias (servidor y dispositivo) y reglas para reconciliarlas.

## Reversibility

Moderada: quitar la cola obliga a rehacer registrar e historial. Los datos del servidor no cambian.

## Links

`docs/superpowers/specs/2026-11-30-pwa-offline-design.md`, `src/application/tankings/`.
