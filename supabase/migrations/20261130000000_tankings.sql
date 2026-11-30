-- Tanqueos. La fecha futura se valida en el dominio porque depende de la zona horaria.
create table public.tankings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  odometer bigint not null check (odometer >= 0),
  amount numeric(12, 2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tankings_user_date_idx on public.tankings (user_id, date);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end
$$;

create trigger tankings_updated_at before update on public.tankings
  for each row execute function public.set_updated_at();

alter table public.tankings enable row level security;
revoke all on public.tankings from anon, authenticated;
grant select, insert, update, delete on public.tankings to authenticated;
-- La clave de servicio solo se usa en tareas administrativas y en pruebas.
grant all on public.tankings to service_role;

create policy tankings_select on public.tankings for select to authenticated
  using ((select auth.uid()) = user_id);
create policy tankings_insert on public.tankings for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy tankings_update on public.tankings for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy tankings_delete on public.tankings for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Consulta mínima para la tarea que evita la pausa del plan gratuito. No lee tablas.
create function public.keepalive() returns text
language sql stable set search_path = '' as $$ select 'ok'::text $$;

revoke all on function public.keepalive() from public;
grant execute on function public.keepalive() to anon;
