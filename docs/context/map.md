# Map of the project

| Area | Code | ADR | Requirements |
| --- | --- | --- | --- |
| base | src/app/**, .github/workflows/**, vite.config.* | 0001 | SDD §5, §6, §16 |
| auth | src/features/auth/**, src/infrastructure/** | 0001 | SDD RF-01, §11 |
| datos | supabase/**, src/infrastructure/** | 0001 | SDD §10 |
| dominio | src/domain/**, src/application/** | - | SDD §9, spec §5 |
| historial | src/features/tankings/**, src/features/history/**, src/infrastructure/local/** | - | SDD RF-02, RF-05 |
| analisis | src/features/dashboard/**, src/features/analytics/** | - | SDD RF-03, RF-04, RF-06 |
| importar-exportar | src/features/import-export/**, src/domain/import/**, src/domain/export/**, src/infrastructure/files/** | - | SDD RF-07, RF-08, §14 |
