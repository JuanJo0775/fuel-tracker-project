# PWA con registro sin conexión

Fecha: 2026-11-30. Estado: aprobado el 2026-11-30. Amplía el diseño principal. Decisión registrada en `docs/adr/0002-trabajo-sin-conexion.md`.

## Intención

Usar Fuel Tracker como app en el celular y anotar un tanqueo sin señal; se envía solo después.

## Alternativas

| Opción | Sin conexión | Resultado |
| --- | --- | --- |
| **A, elegida por el usuario** | Ver el último historial y registrar | Sin conflictos |
| B | También editar y borrar | Exige resolver conflictos entre dispositivos |

## Comportamiento

- **Instalable:** `vite-plugin-pwa`; manifiesto en español, iconos propios, modo `standalone`, bajo
  `/fuel-tracker-project/`. En iPhone se explica «Compartir → Añadir a pantalla de inicio».
- **Versión nueva:** aviso con botón «Actualizar». Nunca recarga sola.
- **Caché:** solo los archivos de la app. Las respuestas de Supabase no las guarda el *service worker*.
- **Copia local** (IndexedDB, `idb`): último historial descargado y cola de envíos, ambos separados
  por `user_id`. Supabase sigue siendo la fuente principal (SDD RNF-01).
- **Registrar:** siempre entra a la cola y se intenta enviar de inmediato. El `id` se genera en el
  formulario; si el servidor responde que ese `id` ya existe, cuenta como enviado.
- **Reintentos:** al abrir, al recuperar conexión, al volver a la app, al iniciar sesión y cada 30 s
  mientras haya pendientes. De a uno, del más antiguo al más nuevo. Fallo de red, 429 o 5xx: se
  detiene y reintenta luego. Datos rechazados: «requiere atención», con el motivo, para corregir o
  descartar.
- **Sin sesión válida:** la cola se pausa y pide entrar; no se pierde nada. Sin conexión, quien ya
  tenía sesión puede abrir la app y registrar.
- **Estados visibles:** «por enviar», «requiere atención» y aviso con el número de pendientes. Los
  pendientes aparecen en el historial marcados y **no cuentan en los indicadores** hasta enviarse,
  con una nota que lo dice.
- **Editar y borrar:** requieren conexión. Un pendiente sí se puede corregir o descartar.
- **Cerrar sesión:** borra la copia del historial. Con pendientes, avisa y pide confirmación; si se
  confirma, se descartan.

## Dependencias nuevas

`vite-plugin-pwa`, `idb` y, para pruebas, `fake-indexeddb`.

## Pruebas

La cola se prueba en `src/application` con un repositorio falso e IndexedDB simulado. La instalación
y el corte de red se comprueban a mano en un celular antes de dar la fase por terminada.

## Límites

Sin *Background Sync*: con la app cerrada no se envía nada. iOS puede borrar los datos locales de
una web sin instalar que no se use en semanas.

## Entrega

La fase 4 se divide: 4a registro e historial sobre el repositorio y la cola; 4b instalación y
avisos. El estilo visual se acuerda con maquetas al empezar 4a.
