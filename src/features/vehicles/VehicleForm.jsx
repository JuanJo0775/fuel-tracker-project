import { useRef, useState } from 'react';
import Field from '../../components/ui/Field.jsx';
import { todayInBogota } from '../../domain/shared/dates.js';
import { validateVehicle } from '../../domain/vehicles/vehicles.js';
import { useTankings } from '../tankings/useTankings.js';

const failures = {
  duplicado: 'Ya tienes un vehículo con esa placa.',
  conexion: 'No se pudo guardar: no hay conexión.',
};

export default function VehicleForm({ initial, onDone, submitLabel, secondary }) {
  const { service, online } = useTankings();
  // El identificador nace con el formulario: reintentar no duplica.
  const [id] = useState(() => initial?.id ?? crypto.randomUUID());
  const [values, setValues] = useState(() => ({
    type: initial?.type ?? 'carro',
    name: initial?.name ?? '',
    plate: initial?.plate ?? '',
    brand: initial?.brand ?? '',
    model: initial?.model ?? '',
    year: String(initial?.year ?? ''),
  }));
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [saving, setSaving] = useState(false);
  const running = useRef(false);

  const field = (name, label, props) => (
    <Field
      label={label}
      value={values[name]}
      error={errors[name]}
      onChange={(event) => setValues({ ...values, [name]: event.target.value })}
      {...props}
    />
  );

  async function handleSubmit(event) {
    event.preventDefault();
    if (running.current) return;
    const result = validateVehicle(values, { today: todayInBogota() });
    setErrors(result.errors);
    setFailure(null);
    if (!result.value) return;
    running.current = true;
    setSaving(true);
    try {
      await service.saveVehicle({ id, ...result.value });
      onDone?.();
    } catch (error) {
      console.warn(error);
      setFailure(failures[error.code] ?? 'No se pudo guardar. Inténtalo de nuevo.');
    } finally {
      running.current = false;
      setSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-3">
      <fieldset className="flex min-w-0 flex-wrap gap-2">
        <legend className="mb-2 text-suave">Tipo</legend>
        {[
          ['carro', 'Carro'],
          ['moto', 'Moto'],
        ].map(([type, label]) => (
          <label
            key={type}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-linea px-4 has-checked:border-acento has-checked:font-bold"
          >
            <input
              type="radio"
              name="tipo"
              className="accent-acento"
              checked={values.type === type}
              onChange={() => setValues({ ...values, type })}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {field('name', 'Nombre', { maxLength: 40, autoComplete: 'off' })}
      {field('plate', 'Placa', {
        maxLength: 10,
        autoComplete: 'off',
        autoCapitalize: 'characters',
      })}
      {field('brand', 'Marca (opcional)', { maxLength: 40 })}
      {field('model', 'Modelo (opcional)', { maxLength: 40 })}
      {field('year', 'Año (opcional)', { inputMode: 'numeric', maxLength: 4 })}
      {!online && <p className="text-suave">Para guardar un vehículo necesitas conexión.</p>}
      {failure && (
        <p role="alert" className="text-alerta">
          {failure}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving || !online} className="btn btn-primario flex-1">
          {saving ? 'Guardando…' : submitLabel}
        </button>
        {secondary}
      </div>
    </form>
  );
}
