import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import BackLink from '../../components/ui/BackLink.jsx';
import Select from '../../components/ui/Select.jsx';
import { guessColumns } from '../../domain/import/columns.js';
import { reviewRows } from '../../domain/import/rows.js';
import { todayInBogota } from '../../domain/shared/dates.js';
import { FileError, readFile } from '../../infrastructure/files/csv.js';
import { useTankings } from '../tankings/useTankings.js';
import ReviewList from './ReviewList.jsx';

const fields = [
  ['date', 'Columna de la fecha'],
  ['odometer', 'Columna del kilometraje'],
  ['amount', 'Columna del valor'],
];
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const tankingsText = (n) => count(n, 'tanqueo', 'tanqueos');

export default function ImportPage() {
  const { history, pending, vehicle, phase, online, service } = useTankings();
  const [file, setFile] = useState(null);
  const [mapping, setMapping] = useState({});
  const [chosen, setChosen] = useState({});
  const [stage, setStage] = useState('eligiendo');
  const [failure, setFailure] = useState(null);
  const [imported, setImported] = useState(0);
  const running = useRef(false);
  // Lo enviado sin respuesta: hasta saber qué pasó, se reintenta exactamente eso.
  const [unconfirmed, setUnconfirmed] = useState(null);
  // Los identificadores se fijan por línea: reintentar no duplica.
  const ids = useRef(new Map());

  const complete = file && fields.every(([field]) => mapping[field] != null);
  const rows = useMemo(
    () =>
      complete
        ? reviewRows(file.rows, mapping, {
            existing: [...history, ...pending.map((item) => item.tanking)],
            today: todayInBogota(),
            lines: file.lines,
            width: file.headers.length,
          })
        : [],
    [complete, file, mapping, history, pending],
  );
  const isChosen = (row) => Boolean(row.value) && (chosen[row.line] ?? !row.duplicate);
  const selected = rows.filter(isChosen);

  async function choose(event) {
    const [picked] = event.target.files;
    if (!picked) return;
    setFailure(null);
    setFile(null);
    setChosen({});
    setUnconfirmed(null);
    ids.current = new Map();
    setStage('leyendo');
    try {
      const read = await readFile(picked);
      setMapping(guessColumns(read.headers));
      setFile(read);
    } catch (error) {
      console.warn(error);
      setFailure(error instanceof FileError ? error.message : 'No se pudo leer el archivo.');
    }
    setStage('eligiendo');
  }

  function idFor(line) {
    if (!ids.current.has(line)) ids.current.set(line, crypto.randomUUID());
    return ids.current.get(line);
  }

  async function confirm() {
    if (running.current) return;
    running.current = true;
    setStage('importando');
    setFailure(null);
    const values =
      unconfirmed ??
      selected.map((row) => ({
        id: idFor(row.line),
        ...row.value,
        ...(vehicle && { vehicleId: vehicle.id }),
      }));
    try {
      await service.importMany(values);
      setImported(values.length);
      setStage('hecho');
    } catch (error) {
      console.warn(error);
      const lost = error.code === 'conexion';
      setUnconfirmed(lost ? values : null);
      setFailure(
        lost
          ? 'No se pudo confirmar la importación: se perdió la conexión. Reintenta; no se duplicará.'
          : 'No se importó nada: el servidor no aceptó los datos.',
      );
      setStage('eligiendo');
    } finally {
      running.current = false;
    }
  }

  if (stage === 'hecho') {
    const left = rows.length - imported;
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <h1 className="text-2xl font-bold">Importación terminada</h1>
        <p role="status">
          {imported === 1 ? 'Se importó' : 'Se importaron'} {tankingsText(imported)}.
        </p>
        {left > 0 && (
          <p className="text-suave">{count(left, 'fila quedó', 'filas quedaron')} sin importar.</p>
        )}
        <Link to="/historial" className="btn btn-primario">
          Ver el historial
        </Link>
      </div>
    );
  }

  const ready = rows.filter((row) => row.value && !row.duplicate).length;
  const duplicates = rows.filter((row) => row.duplicate).length;
  const rejected = rows.filter((row) => !row.value).length;
  // Sin el historial cargado no se pueden reconocer duplicados.
  const blocked = !online || phase !== 'listo';

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <BackLink fallback="/historial" />
        <h1 className="text-2xl font-bold">Importar tanqueos</h1>
        <p className="text-suave">
          Un archivo CSV o JSON con fecha (DD/MM/AAAA), kilometraje y valor. Nada se guarda hasta
          que confirmes.
        </p>
      </div>
      {!online && <p>Para importar necesitas conexión.</p>}
      {online && phase !== 'listo' && <p>Esperando tu historial para detectar duplicados…</p>}
      <label className="block">
        <span className="mb-1 block text-suave">Archivo CSV o JSON</span>
        <input
          type="file"
          accept=".csv,.json,text/csv,text/plain,application/json"
          className="campo text-base"
          disabled={blocked || stage !== 'eligiendo'}
          onChange={choose}
        />
      </label>
      {stage === 'leyendo' && <p>Leyendo el archivo…</p>}
      {file && (
        <fieldset className="grid gap-3 min-[600px]:grid-cols-3">
          {!complete && <legend className="mb-2">Elige la columna de cada dato.</legend>}
          {fields.map(([field, label]) => (
            <Select
              key={field}
              label={label}
              value={mapping[field] == null ? '' : String(mapping[field])}
              disabled={Boolean(unconfirmed)}
              options={[
                { value: '', label: 'Sin elegir' },
                ...file.headers.map((header, index) => ({
                  value: String(index),
                  label: header || `Columna ${index + 1}`,
                })),
              ]}
              onChange={(value) => {
                setChosen({});
                ids.current = new Map();
                setMapping({ ...mapping, [field]: value === '' ? null : Number(value) });
              }}
            />
          ))}
        </fieldset>
      )}
      {failure && (
        <p role="alert" className="text-alerta">
          {failure}
        </p>
      )}
      {complete && (
        <>
          <p className="font-bold">
            {count(ready, 'listo', 'listos')},{' '}
            {count(duplicates, 'posible duplicado', 'posibles duplicados')},{' '}
            {count(rejected, 'rechazado', 'rechazados')}
          </p>
          <button
            type="button"
            className="btn btn-primario w-full"
            disabled={blocked || (!unconfirmed && selected.length === 0) || stage === 'importando'}
            onClick={confirm}
          >
            {stage === 'importando'
              ? 'Importando…'
              : unconfirmed
                ? 'Reintentar la importación'
                : `Importar ${tankingsText(selected.length)}`}
          </button>
          <ReviewList
            rows={rows}
            isChosen={isChosen}
            locked={Boolean(unconfirmed)}
            onToggle={(row) => setChosen({ ...chosen, [row.line]: !isChosen(row) })}
          />
        </>
      )}
    </div>
  );
}
