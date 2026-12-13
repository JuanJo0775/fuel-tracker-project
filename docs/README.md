# Documentación

## Dónde mirar

| Para… | Ver |
| --- | --- |
| Qué es y cómo se usa | `../README.md` |
| Requisitos y arquitectura originales | `../Software_Design_Document.md` (SDD) |
| Operar el servicio (secretos, Supabase, vigilantes, publicar) | `operacion.md` |
| Por qué se decidió algo difícil de revertir | `adr/` |
| Diseño por tema y planes por fase | `superpowers/specs/`, `superpowers/plans/` |
| Propósito, reglas no negociables, glosario y mapa del código | `context/` |

Si el SDD y un diseño en `superpowers/specs/` se contradicen, manda el diseño.

## Estado por fase

| Fase | Contenido | Estado |
| --- | --- | --- |
| 1 | Base, CI, despliegue y ramas | Hecha |
| 2 | Supabase, seguridad por filas, acceso y recuperación | Hecha |
| 3 | Reglas y cálculos | Hecha |
| 4a | Registrar, historial, apariencia, copia local y cola | Hecha |
| 4b | Instalación, cookies, sugerencia de instalar, avisos | Hecha |
| 5 | Resumen, análisis mensual y gráficos | Hecha |
| 6 | Importar y exportar | Hecha |
| Extra | Selectores propios, gráficas por periodo, tamaños de pantalla y de letra, icono por color, esqueletos y pantalla de carga | Hecho |
| Extra | Varios vehículos con archivo e importación en JSON | Hecho |
| 7 | Verificación final contra el SDD §21 | Pendiente |

Las fases 4b, 5 y los extras se hicieron sin plan escrito, sobre el SDD y pedidos directos; sus
decisiones están en los diseños de `superpowers/specs/`.

## Decisiones posteriores al SDD

| Tema | Decisión |
| --- | --- |
| Nombre y ruta | Repositorio `fuel-tracker-project`; base de Vite `/fuel-tracker-project/` |
| Rutas | Con `#` (GitHub Pages no resuelve rutas internas) |
| Dinero | Centavos enteros en el dominio; la interfaz muestra pesos sin decimales |
| Fechas | `AAAA-MM-DD`; «hoy» en `America/Bogota`; fechas antes de 2000 se rechazan |
| Tramos inválidos | Si el kilometraje baja, ese tramo y el siguiente se excluyen del cálculo |
| Gasto por km | Solo los valores de tanqueos que cierran un tramo válido; es una estimación |
| Avisos | Kilometraje menor que el anterior, mayor que el siguiente o salto de más de 2.000 km: avisa, no bloquea |
| Vehículos | Varios por cuenta, con cifras separadas y archivo; ADR 0004 |
| Sin conexión | ADR 0002 |
| Pausa de Supabase | ADR 0003 |
| Seguridad de claves | Solo clave publicable en el navegador; el despliegue rechaza otro valor |
| Base de desarrollo | Un solo proyecto de Supabase, el de producción |
| Marca | Monograma «FT»; el icono de la pestaña y el instalado siguen el color elegido |
| Interfaz | Español, COP, fechas `DD/MM/AAAA`, sin emojis, sin amarillo; seis colores y tres modos |

## Lecciones

- **Una contraseña terminó en una variable pública** (2026-11-30) por pegarla donde iba la clave
  publicable. Se rotó, se recrearon los usuarios y se borraron los registros. Desde entonces el
  despliegue y la app validan el formato, y la clave va como secreto.
- Los cálculos y las reglas de acceso se prueban antes que las pantallas; las revisiones
  independientes encontraron problemas reales en cada fase, sobre todo en la cola sin conexión.
- Los tamaños de pantalla y de letra se revisan con 18 configuraciones; ver `operacion.md`.
