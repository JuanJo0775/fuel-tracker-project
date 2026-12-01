import { useState } from 'react';
import { Link } from 'react-router';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Dialog from '../../components/ui/Dialog.jsx';
import { amountText, formatDate } from '../../lib/formatters.js';
import ExportBar from '../import-export/ExportBar.jsx';
import TankingForm from '../tankings/TankingForm.jsx';
import { useTankings } from '../tankings/useTankings.js';
import { buildRoute } from './route.js';
import RouteList from './RouteList.jsx';

const MONTHS =
  'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(
    ' ',
  );

function Filter({ label, value, onChange, children }) {
  return (
    <label className="flex-1 text-sm text-suave">
      {label}
      <select className="campo text-tinta" value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  );
}

export default function HistoryPage() {
  const { phase, history, pending, stale, online, service } = useTankings();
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

  function content() {
    if (route.length === 0) {
      if (phase === 'cargando') return <p>Cargando tu historial…</p>;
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
        <div className="mb-4 flex gap-3">
          <Filter label="Año" value={year} onChange={setYear}>
            <option value="">Todos</option>
            {years.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </Filter>
          <Filter label="Mes" value={month} onChange={setMonth}>
            <option value="">Todos</option>
            {MONTHS.map((name, index) => (
              <option key={name} value={String(index + 1).padStart(2, '0')}>
                {name}
              </option>
            ))}
          </Filter>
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
      {phase === 'listo' && <ExportBar history={history} />}
      {content()}
      {editing && (
        <Dialog title="Editar tanqueo" onClose={() => setEditing(null)}>
          <TankingForm
            initial={{
              id: editing.id,
              date: editing.date,
              odometer: String(editing.odometer),
              amount: amountText(editing.amountCents),
            }}
            others={route}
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
