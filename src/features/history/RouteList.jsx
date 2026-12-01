import { CloudUpload, Pencil, Trash2, TriangleAlert } from 'lucide-react';
import { formatCop, formatDate, formatKm } from '../../lib/formatters.js';

function Status({ status }) {
  if (!status) return null;
  const attention = status === 'atencion';
  const Icon = attention ? TriangleAlert : CloudUpload;
  return (
    <span
      className={`flex items-center gap-1.5 font-bold ${attention ? 'text-alerta' : 'text-acento'}`}
    >
      <Icon aria-hidden="true" size={16} />
      {attention ? 'Requiere atención' : 'Por enviar'}
    </span>
  );
}

export default function RouteList({ entries, online, onEdit, onRemove }) {
  return (
    <ol>
      {entries.map((entry) => {
        const date = formatDate(entry.date);
        // Un pendiente vive en el dispositivo: se puede cambiar sin conexión.
        const disabled = !entry.status && !online;
        return (
          <li key={entry.id}>
            <div className={`parada ${entry.status ? 'pendiente' : ''}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-2xl font-bold whitespace-nowrap">
                  {formatKm(entry.odometer)}
                </span>
                <span className="ml-auto text-xl font-semibold whitespace-nowrap">
                  {formatCop(entry.amountCents)}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 text-suave">
                <span className="flex flex-wrap items-center gap-3">
                  {date}
                  <Status status={entry.status} />
                </span>
                <span className="ml-auto flex">
                  <button
                    type="button"
                    className="btn-icono"
                    disabled={disabled}
                    aria-label={`${entry.status ? 'Corregir' : 'Editar'} el tanqueo del ${date}`}
                    onClick={() => onEdit(entry)}
                  >
                    <Pencil aria-hidden="true" size={20} />
                  </button>
                  <button
                    type="button"
                    className="btn-icono"
                    disabled={disabled}
                    aria-label={`${entry.status ? 'Descartar' : 'Borrar'} el tanqueo del ${date}`}
                    onClick={() => onRemove(entry)}
                  >
                    <Trash2 aria-hidden="true" size={20} />
                  </button>
                </span>
              </div>
            </div>
            {entry.segment && (
              <div className={`tramo ${entry.segment.kind}`}>
                {entry.segment.kind === 'mal' && <TriangleAlert aria-hidden="true" size={18} />}
                {entry.segment.text}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
