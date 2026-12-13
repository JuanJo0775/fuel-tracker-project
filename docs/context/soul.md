# Soul of Fuel Tracker

## Purpose

Aplicación web personal para registrar tanqueos y consultar gasto y kilometraje de sus vehículos, desde
el celular y el computador. Reemplaza anotaciones dispersas.

## Users

Un único usuario, el dueño. Necesita registrar en pocos pasos y confiar en las cifras.

## Non-negotiable rules

- No inventar ni modificar datos introducidos por el usuario.
- Ausencia de datos no es cero: un indicador sin datos suficientes no se muestra.
- El gasto por km es una estimación y se presenta como tal. No se calculan km por litro.
- Se excluyen de los cálculos el intervalo en que el kilometraje disminuye y el siguiente.
- Dinero en centavos enteros dentro del dominio.
- Fechas de calendario `YYYY-MM-DD`; «hoy» se calcula en `America/Bogota`.
- RLS siempre activo; sin acceso anónimo a los registros.
- Ningún secreto ni dato real en el repositorio, que es público.

## Quality bar

Pruebas, ESLint y compilación en verde (SDD §15.7). Responsive, con prioridad para el celular.

## Standards that apply

TDD en reglas de negocio y cálculos. Interfaz en español, moneda COP, fechas `DD/MM/AAAA`.

## Where requirements live

`Software_Design_Document.md` y `docs/superpowers/specs/`. Si se contradicen, manda el spec.

## Decisions an agent must ask about

Reglas de negocio, costos, alcance nuevo, dependencias nuevas, y todo lo que escriba o borre en
Supabase de producción, que es también la base de desarrollo local.
