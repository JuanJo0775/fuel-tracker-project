-- Datos inventados con el esquema anterior, para ensayar la migración de vehículos en CI.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test'),
  ('00000000-0000-0000-0000-00000000000c', 'sin-tanqueos@example.test');

insert into public.tankings (user_id, date, odometer, amount, updated_at) values
  ('00000000-0000-0000-0000-00000000000a', '2026-01-01', 100, 1000, '2026-01-01'),
  ('00000000-0000-0000-0000-00000000000a', '2026-02-01', 200, 1000, '2026-01-01'),
  ('00000000-0000-0000-0000-00000000000a', '2026-03-01', 300, 1000, '2026-01-01'),
  ('00000000-0000-0000-0000-00000000000b', '2026-01-01', 500, 2000, '2026-01-01');
