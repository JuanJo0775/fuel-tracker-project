-- Vehículos. Compatible con la app anterior: un tanqueo sin vehículo se asigna solo.
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type text not null default 'carro' check (type in ('carro', 'moto')),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  -- Solo el vehículo creado automáticamente queda sin placa.
  plate text check (plate ~ '^[A-Z0-9]{5,7}$'),
  brand text check (char_length(brand) <= 40),
  model text check (char_length(model) <= 40),
  year smallint check (year between 1900 and 2100),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, plate),
  unique (id, user_id)
);

create trigger vehicles_updated_at before update on public.vehicles
  for each row execute function public.set_updated_at();

alter table public.vehicles enable row level security;
revoke all on public.vehicles from anon, authenticated;
grant select, insert, update, delete on public.vehicles to authenticated;
grant all on public.vehicles to service_role;

create policy vehicles_select on public.vehicles for select to authenticated
  using ((select auth.uid()) = user_id);
create policy vehicles_insert on public.vehicles for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy vehicles_update on public.vehicles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy vehicles_delete on public.vehicles for delete to authenticated
  using ((select auth.uid()) = user_id);

alter table public.tankings add column vehicle_id uuid;

insert into public.vehicles (user_id, name)
  select distinct user_id, 'Mi vehículo' from public.tankings;

-- Asignar no es una edición: se conserva la fecha de cambio de cada tanqueo.
alter table public.tankings disable trigger tankings_updated_at;
update public.tankings t set vehicle_id = v.id from public.vehicles v where v.user_id = t.user_id;
alter table public.tankings enable trigger tankings_updated_at;

alter table public.tankings alter column vehicle_id set not null;
-- La pareja impide usar el vehículo de otra cuenta; sin cascada, no se borra con tanqueos.
alter table public.tankings add constraint tankings_vehicle_fk
  foreign key (vehicle_id, user_id) references public.vehicles (id, user_id);
create index tankings_vehicle_idx on public.tankings (vehicle_id);

create function public.assign_vehicle() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.vehicle_id is null then
    select id into new.vehicle_id from public.vehicles
      where user_id = new.user_id order by created_at, id limit 1;
    if new.vehicle_id is null then
      insert into public.vehicles (user_id, name) values (new.user_id, 'Mi vehículo')
        returning id into new.vehicle_id;
    end if;
  end if;
  return new;
end
$$;

create trigger tankings_assign_vehicle before insert on public.tankings
  for each row execute function public.assign_vehicle();
