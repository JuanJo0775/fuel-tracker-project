# 0001. Aplicación estática con React y Supabase, publicada en GitHub Pages

- **Status:** accepted
- **Date:** 2026-11-30

## Context

Aplicación personal, un usuario, sin presupuesto para servidor. Repositorio público. Supabase en
plan gratuito, que pausa proyectos inactivos. Sin Docker en el PC de desarrollo.

## Decision

React + Vite en JavaScript/JSX, Tailwind CSS, Lucide React y Chart.js. Supabase para autenticación y
PostgreSQL con RLS, sin backend propio. `react-router` con rutas `#` y `papaparse` para CSV. Vitest,
React Testing Library y Playwright. GitHub Actions publica en GitHub Pages. Una tarea programada
consulta Supabase cada dos días para evitar la pausa.

## Alternatives

- **Neon:** despierta solo, pero cambia base de datos y autenticación, con puntos sin verificar.
- **Supabase Pro:** evita la pausa, pero cuesta unos 25 USD al mes.
- **TypeScript:** más seguridad de tipos; no es necesario para este alcance (SDD §5.1).

## Consequences

Sin servidor que mantener. La seguridad depende de RLS. La tarea contra la pausa no tiene garantía
de Supabase y se revisa dos semanas después de activarla.

## Reversibility

Cambiar de proveedor obliga a rehacer `infrastructure`, autenticación y migraciones; el dominio se
conserva. Cambiar de framework es reescribir la interfaz.

## Links

`docs/superpowers/specs/2026-11-30-fuel-tracker-design.md`
