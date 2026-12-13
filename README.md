# Fuel Tracker

Aplicación web personal, instalable como app, para registrar tanqueos y ver cuánto se gasta en
combustible y cuántos kilómetros se recorren. Funciona sin conexión.

<https://juanjo0775.github.io/fuel-tracker-project/>

Estado: terminada la primera versión; solo falta la verificación final de `docs/README.md`.

## Qué hace

- **Vehículos:** carros y motos con nombre, placa, marca, modelo y año; cada uno con su historial y
  sus cifras. Con uno se entra directo; con varios se elige y se recuerda. Se pueden archivar.
- **Registrar:** kilometraje en un odómetro, valor (los puntos de miles aparecen solos) y fecha. Avisa
  si el kilometraje no cuadra con los vecinos, sin bloquear. Sin conexión queda «por enviar» y se
  envía solo al volver la señal.
- **Historial:** el recorrido tanqueo a tanqueo con los kilómetros de cada tramo, filtros por año y
  mes, edición y borrado (estos requieren conexión).
- **Resumen:** indicadores históricos, análisis por mes con comparación y tres gráficos por periodo
  (6 o 12 meses recientes, o un año), con la tabla completa.
- **Importar y exportar** (en Historial): CSV o JSON con fecha, kilometraje y valor, al vehículo elegido. Se revisa antes de
  guardar, los posibles duplicados quedan desmarcados y entra todo o nada. Exporta CSV y JSON.
- **Ajustes:** seis colores, modo claro, oscuro o automático, instalar o desinstalar la app,
  privacidad, contraseña y cerrar sesión.
- **App instalable:** el icono toma el color elegido al instalar; para cambiarlo, reinstala. Avisa
  cuando hay versión nueva y nunca recarga sola.

Reglas de los cálculos: un tramo donde el kilometraje baja y el siguiente se excluyen hasta corregir
el dato; el gasto por kilómetro es una estimación; los tanqueos por enviar no cuentan en las cifras.
Detalle en `docs/superpowers/specs/`.

## Tecnologías

React 19, Vite, Tailwind CSS, React Router (rutas con `#`), Chart.js, Supabase (autenticación y
PostgreSQL con seguridad por filas), IndexedDB (`idb`), `vite-plugin-pwa`, Papa Parse, Vitest,
React Testing Library, ESLint y Prettier. Sin backend propio.

## Estructura

```text
src/domain/          reglas y cálculos puros (sin React ni Supabase)
src/application/     cola de envíos y casos de uso
src/infrastructure/  Supabase, copia local (IndexedDB) y archivos
src/features/        pantallas por funcionalidad
src/components/      piezas de interfaz compartidas
supabase/migrations/ esquema y seguridad de la base de datos
tests/               unit/ e integration/ (seguridad contra un Supabase temporal)
docs/                decisiones, diseño, planes y operación
```

## Desarrollo

Requiere Node 24 o posterior y npm.

```bash
npm ci
cp .env.example .env     # completa URL y clave publicable de Supabase
npm run dev              # http://localhost:5173/fuel-tracker-project/
npm test                 # pruebas unitarias
npm run lint
npm run format:check
npm run build
```

`npm run test:integration` comprueba las reglas de acceso y corre en CI contra un Supabase temporal;
en local se omite. Nunca contra producción.

Las variables `VITE_*` quedan visibles en el navegador: solo la URL y la clave **publicable**. La app
y el despliegue rechazan cualquier otro valor.

## Despliegue y operación

Cada cambio en `main` pasa por la CI y se publica en GitHub Pages. Las ramas son `main`
(producción) y `dev` (integración), protegidas: todo entra por pull request con la CI en verde.

Configuración de Supabase, secretos, tareas contra la pausa, avisos y qué hacer si algo falla:
**`docs/operacion.md`**.

## Documentación

- `docs/README.md`: índice, estado y decisiones posteriores al documento de diseño.
- `Software_Design_Document.md`: requisitos y arquitectura originales.
- `docs/adr/`: decisiones difíciles de revertir.
- `docs/superpowers/specs/` y `plans/`: diseños y planes por fase.
- `docs/context/`: propósito, glosario y mapa del código.
