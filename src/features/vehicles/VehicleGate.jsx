import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { LoadingScreen } from '../../components/ui/Loading.jsx';
import Select from '../../components/ui/Select.jsx';
import { activeVehicles } from '../../domain/vehicles/vehicles.js';
import { useTankings } from '../tankings/useTankings.js';
import { vehicleDetail, vehicleIcon, vehicleLabel } from './labels.js';
import VehicleForm from './VehicleForm.jsx';

// Pantallas que escriben tanqueos: necesitan saber a qué vehículo van.
const WRITING = ['/registrar', '/historial/importar'];

function useReactivate() {
  const { service } = useTankings();
  const [failure, setFailure] = useState(null);
  async function reactivate(id) {
    setFailure(null);
    try {
      await service.setArchived(id, false);
    } catch (error) {
      console.warn(error);
      setFailure('No se pudo reactivar. Revisa tu conexión.');
    }
  }
  return { failure, reactivate };
}

function ReactivateButton({ vehicle, onClick }) {
  const { online } = useTankings();
  return (
    <button
      type="button"
      className="btn btn-secundario"
      disabled={!online}
      onClick={() => onClick(vehicle.id)}
    >
      Reactivar {vehicle.name}
    </button>
  );
}

function NoActiveVehicle({ archived }) {
  const { failure, reactivate } = useReactivate();
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">
        {archived.length ? 'No tienes vehículos activos' : 'Agrega tu primer vehículo'}
      </h1>
      {archived.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {archived.map((vehicle) => (
            <ReactivateButton key={vehicle.id} vehicle={vehicle} onClick={reactivate} />
          ))}
        </div>
      )}
      {failure && (
        <p role="alert" className="text-alerta">
          {failure}
        </p>
      )}
      <VehicleForm submitLabel="Agregar vehículo" />
    </div>
  );
}

function Chooser({ vehicles, onChoose }) {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-bold">¿Qué vehículo?</h1>
      <ul className="space-y-3">
        {vehicles.map((vehicle) => {
          const Icon = vehicleIcon(vehicle);
          return (
            <li key={vehicle.id}>
              <button
                type="button"
                className="flex min-h-16 w-full cursor-pointer items-center gap-4 rounded-2xl border border-linea bg-panel p-4 text-left hover:border-acento"
                onClick={() => onChoose(vehicle.id)}
              >
                <Icon aria-hidden="true" size={28} className="shrink-0 text-acento" />
                <span className="min-w-0">
                  <span className="block text-xl font-bold break-words">{vehicle.name}</span>
                  <span className="block text-suave">{vehicleDetail(vehicle)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Link to="/ajustes/vehiculos" className="mt-4 inline-block min-h-11 content-center underline">
        Administrar vehículos
      </Link>
    </div>
  );
}

function Archived({ vehicle }) {
  const { failure, reactivate } = useReactivate();
  return (
    <div className="mx-auto max-w-md space-y-3">
      <p>{vehicle.name} está archivado. Reactívalo para registrar o importar tanqueos.</p>
      <ReactivateButton vehicle={vehicle} onClick={reactivate} />
      {failure && (
        <p role="alert" className="text-alerta">
          {failure}
        </p>
      )}
    </div>
  );
}

export default function VehicleGate() {
  const { settled, online, vehicles, vehicle, choose } = useTankings();
  const writing = WRITING.includes(useLocation().pathname);

  // Sin lista (primer arranque o sin conexión) la app funciona como antes: la base asigna.
  if (vehicles === null) {
    return writing && online && !settled ? <LoadingScreen /> : <Outlet />;
  }

  const active = activeVehicles(vehicles);
  if (!vehicle) {
    if (active.length === 0) {
      return <NoActiveVehicle archived={vehicles.filter((v) => v.archivedAt)} />;
    }
    return <Chooser vehicles={active} onChoose={choose} />;
  }

  const options = vehicle.archivedAt ? [...active, vehicle] : active;
  return (
    <>
      {(active.length > 1 || vehicle.archivedAt) && (
        <div className="mx-auto mb-4 max-w-md">
          <Select
            label="Vehículo"
            value={vehicle.id}
            onChange={choose}
            options={options.map((v) => ({ value: v.id, label: vehicleLabel(v) }))}
          />
        </div>
      )}
      {writing && vehicle.archivedAt ? (
        <Archived vehicle={vehicle} />
      ) : (
        // Al cambiar de vehículo, formularios y filtros empiezan de cero.
        <Outlet key={vehicle.id} />
      )}
    </>
  );
}
