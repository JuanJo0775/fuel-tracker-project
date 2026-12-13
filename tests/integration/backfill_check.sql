do $$
begin
  assert (select count(*) from public.tankings) = 4, 'se perdieron tanqueos';
  assert (select count(*) from public.vehicles) = 2, 'debe haber un vehículo por cuenta con tanqueos';
  assert (
    select count(*) from public.tankings t
    join public.vehicles v on v.id = t.vehicle_id and v.user_id = t.user_id
    where v.name = 'Mi vehículo'
  ) = 4, 'hay tanqueos sin su vehículo';
  assert (select count(*) from public.tankings where updated_at = '2026-01-01') = 4,
    'asignar el vehículo cambió la fecha de edición';
end
$$;

-- El ensayo no deja datos para las pruebas siguientes.
delete from public.tankings;
delete from public.vehicles;
delete from auth.users;
