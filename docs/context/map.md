# Map of the project

| Area | Code | ADR | Requirements |
| --- | --- | --- | --- |
| base | src/app/**, .github/workflows/deploy.yml, .github/workflows/ci.yml, vite.config.* | 0001 | SDD §5, §6, §16 |
| auth | src/features/auth/**, src/infrastructure/supabase/auth*.js | 0001 | SDD RF-01, §11 |
| datos | supabase/**, src/infrastructure/supabase/**, .github/workflows/keepalive.yml | 0001, 0003 | SDD §10 |
| dominio | src/domain/**, src/application/** | - | SDD §9, spec §5 |
| historial | src/features/tankings/**, src/features/history/**, src/infrastructure/local/** | 0002 | SDD RF-02, RF-05 |
| analisis | src/features/dashboard/**, src/features/analytics/** | - | SDD RF-03, RF-04, RF-06 |
| importar-exportar | src/features/import-export/**, src/domain/import/**, src/domain/export/**, src/infrastructure/files/** | - | SDD RF-07, RF-08, §14 |
| app-instalable | src/features/pwa/**, src/features/legal/**, public/**, vite.config.* | 0002 | spec PWA |
| apariencia | src/features/appearance/**, src/features/settings/**, src/styles/**, src/components/** | - | spec diseño visual |
| vehiculos | src/features/vehicles/**, src/domain/vehicles/** | 0004 | spec vehículos |
