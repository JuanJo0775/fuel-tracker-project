import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import BackLink from '../../components/ui/BackLink.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Dialog from '../../components/ui/Dialog.jsx';
import { activeVehicles } from '../../domain/vehicles/vehicles.js';
import { useTankings } from '../tankings/useTankings.js';
import { vehicleDetail, vehicleIcon } from './labels.js';
import VehicleForm from './VehicleForm.jsx';

export default function VehiclesPage() {
  const { vehicles, allHistory, queue, idOf, service, choose, online } = useTankings();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(null); // 'nuevo' o el vehículo.
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(null);

  const used = new Set([...allHistory, ...queue.map((item) => item.tanking)].map(idOf));
  const list = vehicles ?? [];
  const active = activeVehicles(list);
  const archived = list.filter((vehicle) => vehicle.archivedAt);

  async function attempt(action) {
    setBusy(true);
    setFailure(null);
    try {
      await action();
    } catch (error) {
      console.warn(error);
      setFailure('No se pudo completar. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  async function confirmRemove() {
    await attempt(() => service.removeVehicle(removing.id));
    setRemoving(null);
  }

  function view(vehicle) {
    choose(vehicle.id);
    navigate('/historial');
  }

  const card = (vehicle) => {
    const Icon = vehicleIcon(vehicle);
    const { name } = vehicle;
    return (
      <li key={vehicle.id} className="rounded-2xl bg-panel p-4">
        <div className="flex items-center gap-3">
          <Icon aria-hidden="true" size={28} className="shrink-0 text-acento" />
          <div className="min-w-0">
            <p className="text-xl font-bold break-words">{name}</p>
            <p className="text-suave">{vehicleDetail(vehicle)}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-secundario"
            aria-label={`Ver historial de ${name}`}
            onClick={() => view(vehicle)}
          >
            Ver historial
          </button>
          <button
            type="button"
            className="btn btn-secundario"
            aria-label={`Editar ${name}`}
            disabled={!online}
            onClick={() => setEditing(vehicle)}
          >
            Editar
          </button>
          <button
            type="button"
            className="btn btn-secundario"
            aria-label={`${vehicle.archivedAt ? 'Reactivar' : 'Archivar'} ${name}`}
            disabled={!online || busy}
            onClick={() => attempt(() => service.setArchived(vehicle.id, !vehicle.archivedAt))}
          >
            {vehicle.archivedAt ? 'Reactivar' : 'Archivar'}
          </button>
          {!used.has(vehicle.id) && (
            <button
              type="button"
              className="btn btn-secundario"
              aria-label={`Eliminar ${name}`}
              disabled={!online}
              onClick={() => setRemoving(vehicle)}
            >
              Eliminar
            </button>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <BackLink fallback="/ajustes" />
        <h1 className="text-2xl font-bold">Vehículos</h1>
      </div>
      {!online && <p className="text-suave">Para hacer cambios necesitas conexión.</p>}
      {vehicles === null && <p>No se pudo cargar la lista. Revisa tu conexión.</p>}
      {failure && (
        <p role="alert" className="text-alerta">
          {failure}
        </p>
      )}
      <button
        type="button"
        className="btn btn-primario w-full"
        disabled={!online || vehicles === null}
        onClick={() => setEditing('nuevo')}
      >
        <Plus aria-hidden="true" size={20} />
        Agregar vehículo
      </button>
      <ul className="space-y-3">{active.map(card)}</ul>
      {archived.length > 0 && (
        <>
          <h2 className="text-xl font-bold">Archivados</h2>
          <ul className="space-y-3">{archived.map(card)}</ul>
        </>
      )}
      {editing && (
        <Dialog
          title={editing === 'nuevo' ? 'Agregar vehículo' : 'Editar vehículo'}
          onClose={() => setEditing(null)}
        >
          <VehicleForm
            initial={editing === 'nuevo' ? undefined : editing}
            onDone={() => setEditing(null)}
            submitLabel="Guardar vehículo"
            secondary={
              <button type="button" className="btn btn-secundario" onClick={() => setEditing(null)}>
                Cancelar
              </button>
            }
          />
        </Dialog>
      )}
      {removing && (
        <ConfirmDialog
          title="Eliminar vehículo"
          message={`Se eliminará ${removing.name}. No tiene tanqueos. No se puede deshacer.`}
          action="Eliminar"
          pending={busy}
          onConfirm={confirmRemove}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
