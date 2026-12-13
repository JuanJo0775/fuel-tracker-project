import { Download, Upload } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { exportName, toCsv, toJson } from '../../domain/export/serialize.js';
import { todayInBogota } from '../../domain/shared/dates.js';
import { download } from '../../infrastructure/files/csv.js';
import { device } from '../pwa/platform.js';

const formats = [
  ['CSV', 'csv', 'text/csv', toCsv],
  ['JSON', 'json', 'application/json', toJson],
];

export default function ExportBar({ history, vehicle }) {
  const [message, setMessage] = useState(null);

  async function save([, extension, type, serialize]) {
    const name = exportName(extension, todayInBogota(), vehicle?.plate);
    try {
      const share = device() === 'ios';
      const result = await download(name, serialize(history, vehicle), type, { share });
      if (result === 'cancelado') return setMessage(null);
      const where = result === 'descargado' ? ' Búscalo en tus descargas.' : '';
      setMessage({ role: 'status', text: `Archivo listo: ${name}.${where}` });
    } catch (error) {
      console.warn(error);
      setMessage({ role: 'alert', text: 'No se pudo crear el archivo.' });
    }
  }

  return (
    <div className="mb-4">
      <div className="flex flex-wrap gap-2">
        <Link to="/historial/importar" className="btn btn-secundario">
          <Upload aria-hidden="true" size={18} />
          Importar
        </Link>
        {history.length > 0 &&
          formats.map((format) => (
            <button
              key={format[0]}
              type="button"
              className="btn btn-secundario"
              onClick={() => save(format)}
            >
              <Download aria-hidden="true" size={18} />
              Exportar {format[0]}
            </button>
          ))}
      </div>
      {message && (
        <p
          role={message.role}
          className={`mt-2 ${message.role === 'alert' ? 'text-alerta' : 'text-acento'}`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
