import { useState } from 'react';
import { Link } from 'react-router';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Dialog from '../../components/ui/Dialog.jsx';
import { HistorySkeleton } from '../../components/ui/Loading.jsx';
import Select from '../../components/ui/Select.jsx';
import { amountText, formatDate } from '../../lib/formatters.js';
import ExportBar from '../import-export/ExportBar.jsx';
import { activeVehicles } from '../../domain/vehicles/vehicles.js';
import TankingForm from '../tankings/TankingForm.jsx';
import { useTankings } from '../tankings/useTankings.js';
import { buildRoute } from './route.js';
import RouteList from './RouteList.jsx';

const MONTHS =
  'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(
    ' ',
  );

export default function HistoryPage() {
  const { phase, history, pending, stale, online, service, ...context } = useTankings();
  const { allHistory, queue, vehicles, vehicle, idOf, orphan } = context;
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(null);

  const route = buildRoute(history, pending);
  const years = [...new Set(route.map((entry) => entry.date.slice(0, 4)))];
  const visible = route.filter(
    (entry) =>
      (!year || entry.date.startsWith(year)) && (!month || entry.date.slice(5, 7) === month),
  );

  async function confirmRemove() {
    setBusy(true);
    setFailure(null);
    try {
      await (removing.status ? service.discard(removing.id) : service.remove(removing.id));
    } catch (error) {
      console.warn(error);
      setFailure('No se pudo completar. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  }

  async function saveEdit(value) {
    await (editing.status ? service.correct(editing.id, value) : service.update(editing.id, value));
    setEditing(null);
  }

  // Con varios activos, un tanqueo mal asignado se puede pasar a otro.
  const active = activeVehicles(vehicles ?? []);
  const lost = editing?.status && orphan(editing);
  const movable = lost || (active.length > 1 && !vehicle?.archivedAt);

  function content() {
    if (route.length === 0) {
      if (phase === 'cargando') return <HistorySkeleton />;
      if (phase === 'error') {
        return (
          <div role="alert">
            <p className="mb-3">No se pudo cargar el historial. Revisa tu conexión.</p>
            <button type="button" className="btn btn-primario" onClick={service.load}>
              Reintentar
            </button>
          </div>
        );
      }
      return (
        <div>
          <p className="mb-3">Todavía no hay tanqueos.</p>
          <Link to="/registrar" className="btn btn-primario">
            Registrar el primero
          </Link>
        </div>
      );
    }
    return (
      <>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="min-w-[min(9rem,100%)] flex-1">
            <Select
              label="Año"
              value={year}
              onChange={setYear}
              options={[
                { value: '', label: 'Todos' },
                ...years.map((option) => ({ value: option, label: option })),
              ]}
            />
          </div>
          <div className="min-w-[min(9rem,100%)] flex-1">
            <Select
              label="Mes"
              value={month}
              onChange={setMonth}
              options={[
                { value: '', label: 'Todos' },
                ...MONTHS.map((name, index) => ({
                  value: String(index + 1).padStart(2, '0'),
                  label: name,
                })),
              ]}
            />
          </div>
        </div>
        {visible.length === 0 ? (
          <p>No hay tanqueos en ese período.</p>
        ) : (
          <RouteList entries={visible} online={online} onEdit={setEditing} onRemove={setRemoving} />
        )}
      </>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Historial</h1>
      {stale && phase === 'listo' && (
        <p className="mb-3 text-suave">Sin actualizar: los datos pueden estar desactualizados.</p>
      )}
      {!online && <p className="mb-3 text-suave">Para editar o borrar necesitas conexión.</p>}
      {pending.length > 0 && (
        <p className="mb-3 text-suave">Los tanqueos por enviar no cuentan en los cálculos.</p>
      )}
      {failure && (
        <p role="alert" className="mb-3 text-alerta">
          {failure}
        </p>
      )}
      {phase === 'listo' && <ExportBar history={history} vehicle={vehicle} />}
      {content()}
      {editing && (
        <Dialog title="Editar tanqueo" onClose={() => setEditing(null)}>
          <TankingForm
            initial={{
              id: editing.id,
              date: editing.date,
              odometer: String(editing.odometer),
              amount: amountText(editing.amountCents),
              ...(movable && { vehicleId: lost ? vehicle?.id : idOf(editing) }),
            }}
            others={movable ? [...allHistory, ...queue.map((item) => item.tanking)] : route}
            vehicles={movable ? active : undefined}
            idOf={idOf}
            onSubmit={saveEdit}
            submitLabel="Guardar cambios"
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
          title={removing.status ? 'Descartar tanqueo' : 'Borrar tanqueo'}
          message={`Se quitará el tanqueo del ${formatDate(removing.date)}. No se puede deshacer.`}
          action={removing.status ? 'Descartar' : 'Borrar'}
          pending={busy}
          onConfirm={confirmRemove}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
