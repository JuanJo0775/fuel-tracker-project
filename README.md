# Fuel Tracker

Aplicación web personal para registrar tanqueos y consultar gasto de combustible y kilometraje.

Estado: fase 1 (base). Todavía no registra datos. Diseño en `docs/superpowers/specs/`.

## Tecnologías

React, Vite, Tailwind CSS, Vitest, React Testing Library, ESLint y Prettier. Supabase llega en la
fase 2.

## Requisitos

Node 24 o posterior y npm.

## Instalación y ejecución

```bash
npm ci
npm run dev
```

La aplicación abre en la ruta `/fuel-tracker-project/` del servidor local.

## Pruebas y calidad

```bash
npm test
npm run lint
npm run format:check
```

## Compilación

```bash
npm run build     # genera dist/
npm run preview
```

## Variables de entorno

Ver `.env.example`. Se usan desde la fase 2. Las variables `VITE_*` quedan visibles en el navegador.

## Supabase y migraciones

Se documentan en la fase 2.

## Despliegue

Cada cambio en `main` ejecuta la CI y, si pasa, publica en
<https://juanjo0775.github.io/fuel-tracker-project/>.

## Ramas

`main` es producción y `dev` integra. Los cambios entran por pull request con la CI en verde.
