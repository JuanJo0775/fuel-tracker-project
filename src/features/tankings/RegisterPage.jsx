import { useState } from 'react';
import { activeVehicles } from '../../domain/vehicles/vehicles.js';
import { vehicleLabel } from '../vehicles/labels.js';
import TankingForm from './TankingForm.jsx';
import { useTankings } from './useTankings.js';

const results = {
  enviado: 'Tanqueo guardado.',
  pendiente: 'Guardado en este dispositivo. Está por enviar: se enviará cuando haya conexión.',
};

export default function RegisterPage() {
  const { history, pending, vehicle, vehicles, service } = useTankings();
  // Con varios, el selector de arriba ya dice a cuál va.
  const single = vehicle && activeVehicles(vehicles).length === 1;
  // El identificador nace con el formulario: reintentar no duplica el registro.
  const [id, setId] = useState(() => crypto.randomUUID());
  const [result, setResult] = useState(null);

  function reset() {
    setId(crypto.randomUUID());
    setResult(null);
  }

  async function save(value) {
    setResult(null);
    const status = await service.register({
      id,
      ...value,
      ...(vehicle && { vehicleId: vehicle.id }),
    });
    setId(crypto.randomUUID());
    setResult(status);
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-bold">Registrar tanqueo</h1>
      {single && (
        <p className="-mt-2 mb-4 text-suave">
          Se guarda en: <strong className="break-words">{vehicleLabel(vehicle)}</strong>
        </p>
      )}
      {results[result] && (
        <p role="status" className="mb-4 rounded-xl border border-acento p-3">
          {results[result]}
        </p>
      )}
      {result === 'atencion' && (
        <p role="alert" className="mb-4 rounded-xl border border-alerta p-3 text-alerta">
          El servidor no aceptó el registro. Revísalo en el historial.
        </p>
      )}
      <TankingForm
        key={id}
        others={[...history, ...pending.map((item) => item.tanking)]}
        onSubmit={save}
        submitLabel="Guardar tanqueo"
        secondary={
          <button type="button" className="btn btn-secundario" onClick={reset}>
            Limpiar
          </button>
        }
      />
    </div>
  );
}
