# Fuel Tracker: diseño

Fecha: 2026-11-30. Estado: aprobado el 2026-11-30.

Complementa a `Software_Design_Document.md` (SDD). El SDD sigue siendo la referencia de
requisitos; aquí van lo acordado después y lo que el SDD dejaba abierto. Si se contradicen,
manda este documento.

## 1. Intención

Reunir en un solo lugar registros de tanqueo hoy dispersos en notas, y consultar gasto y
kilometraje desde el celular y el computador. Un único usuario.

**Metas:** registrar un tanqueo en pocos pasos; historial persistente y editable; indicadores
fieles a los datos; importar el historial y exportar respaldos.

**No metas:** todo lo del SDD §20. Tampoco leer notas libres dentro de la app.

**Sería un fracaso:** mostrar cifras engañosas, perder o alterar registros, o publicar datos
reales en el repositorio.

## 2. Restricciones

- Repositorio público `JuanJo0775/fuel-tracker-project`; GitHub Pages en
  `/fuel-tracker-project/` (reemplaza a `fuel-tracker` en el SDD).
- Supabase en plan gratuito.
- Sin Docker ni Supabase CLI en el PC de desarrollo.
- La app funciona con cualquier fecha inicial, también sin registros.
- Datos reales nunca en el repositorio, ni en pruebas ni en ejemplos.

## 3. Alternativas consideradas

| Tema | Opciones | Elegida y por qué |
| --- | --- | --- |
| Pausa de Supabase | A: tarea programada que consulta la base. B: migrar a Neon (despierta solo, pero rehace datos y autenticación, con puntos sin verificar). C: plan Pro, unos 25 USD/mes. | **A** (elegida por el usuario): respeta el SDD y es gratis. Sin garantía de Supabase. |
| Orden de construcción | A: desplegar una base mínima primero. B: desplegar al final (SDD). | **A** (usuario): los problemas de ruta y redirección aparecen pronto. |
| Pruebas de RLS | Supabase temporal en CI. Segundo proyecto solo para pruebas. | **CI** (usuario): sin instalar nada ni guardar claves. |

## 4. Stack (ADR 0001)

React + Vite, JavaScript/JSX, Tailwind CSS, Lucide React, Chart.js, Supabase
(`@supabase/supabase-js`), Vitest, React Testing Library, Playwright, ESLint, Prettier, npm.
Node 24. CI y despliegue en GitHub Actions.

Dependencias que el SDD no nombra:
- `react-router` con rutas `#`: GitHub Pages no resuelve rutas internas al recargar.
- `papaparse`: leer CSV con comillas y distintos separadores sin escribir un analizador propio.

Sin biblioteca de estado, de fechas ni de decimales. Sin `typecheck`.

La arquitectura por capas del SDD §4 y §6 se mantiene: `domain` no importa React ni Supabase,
y solo `infrastructure` habla con Supabase. Solo se crean los módulos que se usan.

## 5. Reglas de negocio acordadas o precisadas

**Acordadas con el usuario**
- `gasto_por_km` = importes de los tanqueos que cierran un intervalo válido / km de esos
  intervalos. «Gasto total» incluye todos los tanqueos. Vale para el histórico y para cada mes.
- `km_por_dia` de un mes = km de los intervalos que cierran en el mes / días entre el tanqueo que
  abre el primero y el que cierra el último. Con cero días no se muestra.
- Fechas futuras: se rechazan.
- Antes de guardar se avisa, sin bloquear, si el kilometraje es menor que el del registro
  anterior, mayor que el del siguiente, o salta más de 2.000 km respecto a un vecino.
- Una anotación como `150.000 mil` significa 150.000 COP (confirmar al revisar el CSV).

**Decisiones mías**
- Orden: fecha, luego kilometraje, luego fecha de creación. La app señala fechas repetidas.
- Es inválido el intervalo que disminuye (SDD §9.2) y, por decisión del usuario, también se excluye
  el siguiente hasta que se corrija el dato. Kilometraje igual: 0 km, válido. El historial marca los
  intervalos inválidos, los excluidos y los saltos de más de 2.000 km.
- Si los km válidos suman 0, no hay indicadores por km.
- Dinero en centavos enteros dentro del dominio; la interfaz muestra pesos sin decimales.
- «Hoy» y «mes actual» se calculan en `America/Bogota`. Las fechas son texto `YYYY-MM-DD`.
- Promedio mensual de gasto: meses con tanqueos, incluido el actual. De km: meses con intervalos
  válidos.
- «Mes anterior» es el mes calendario previo; sin datos se muestra «sin datos». El mes actual se
  rotula «en curso».
- Gráficos: barras de gasto mensual, barras de km mensuales y línea del importe de cada tanqueo.
  Un mes sin datos queda vacío, no en cero.

## 6. Datos y seguridad

- Tabla `tankings` como en SDD §10, con disparador para `updated_at`, RLS por `auth.uid()` en las
  cuatro operaciones y sin permisos para `anon`.
- El `id` lo genera el formulario: reintentar un envío no duplica el registro.
- La lectura pagina los resultados para no cortar historiales largos (Supabase limita las filas
  por consulta).
- Migraciones SQL en `supabase/migrations/`; las aplica el usuario al proyecto real con
  instrucciones del README.
- En el navegador solo la URL y la clave publicable. Registro público deshabilitado.
- Recuperación de contraseña con flujo PKCE, que no choca con las rutas `#`. El enlace del correo
  debe abrirse en el mismo navegador que lo pidió. Se verifica en la fase 2, junto con los límites
  del correo integrado de Supabase.

### Mantener activo el proyecto
- Función SQL `keepalive()` que devuelve una constante, ejecutable por `anon`; no lee tablas.
- Flujo `keepalive.yml` en `main`, cuatro veces al día con cinco consultas (antes cada dos días: insuficiente según Supabase), que la llama y falla de forma visible si no
  responde. Intenta reactivarse para evitar la desactivación de GitHub a los 60 días.
- Sin verificar: que esta consulta baste para Supabase y que reactivar reinicie el contador. Se
  revisa dos semanas después de activarlo. Respaldo: reactivar desde el panel; el usuario puede
  exportar sus datos con regularidad.

## 7. Importación y exportación

- CSV con asignación de columnas. Fechas `AAAA-MM-DD` o `DD/MM/AAAA`; cualquier otra se rechaza con
  explicación, incluida una sin año. Valores con separador de miles `.`.
- Posible duplicado: misma fecha, kilometraje e importe, contra la base o dentro del archivo. Queda
  desmarcado y el usuario decide.
- Se inserta todo lo confirmado en una sola operación: entra completo o no entra.
- El historial actual se pasa una vez de notas a CSV con ayuda del agente, fuera del repositorio.
- Importar y exportar viven en la sección Historial.

## 8. Entrega

**Ramas:** `main` es producción y lo único que se despliega; `dev` integra. Cada fase entra a `dev`
por pull request y luego pasa a `main`. Protección en ambas, activada cuando exista la CI: pull
request obligatorio, CI en verde, sin *force push* ni borrado, cero aprobaciones. `main` es la rama
por defecto.

**Pruebas:** TDD en el dominio. CI corre formato, lint, pruebas, compilación y, desde la fase 2,
las de integración y RLS contra un Supabase temporal. En local, esas se omiten.

**Fases**, cada una con su plan:
1. Base: scaffold, calidad, una prueba, CI, despliegue de una página mínima, ramas.
2. Supabase: tabla, RLS y sus pruebas, autenticación, recuperación, keepalive.
3. Dominio y cálculos.
4. Registro e historial (aquí se define el estilo visual, con maquetas).
5. Resumen, análisis mensual y gráficos.
6. Importación, exportación y carga del historial real.
7. Verificación final con los criterios del SDD §21.

## 9. Contexto del proyecto (ver `docs/context/`)

- **Propósito:** control personal de gasto de combustible y kilometraje de un vehículo.
- **Usuario:** el dueño, único.
- **Reglas no negociables:** no inventar ni modificar datos; ausencia de datos no es cero; el
  gasto por km es una estimación; sin km por litro; RLS siempre; ningún secreto ni dato real en el
  repositorio.
- **Barra de calidad:** SDD §15.7.

Glosario y mapa se derivan del SDD al escribirlos.

## 10. Queda a criterio de quien construye

Versiones compatibles de las dependencias, nombres internos, composición de componentes y detalles
de configuración, dentro de lo anterior.

## 11. Base de datos para desarrollo local

Decisión del usuario: un solo proyecto de Supabase, el de producción, también desde local. Es una
app personal y los datos de prueba se limpian después.

- Antes de cargar el historial real (fase 6) se borran los datos de prueba, con confirmación del
  usuario.
- Desde ese momento, lo que se haga en local afecta datos reales: conviene exportar un respaldo
  antes de probar cambios que escriban o borren.
- Las pruebas automatizadas nunca usan este proyecto: corren contra el Supabase temporal de CI o
  con dobles (SDD §15.4).
