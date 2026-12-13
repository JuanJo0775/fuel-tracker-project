import { Banknote, Calendar, Fuel } from 'lucide-react';
import { useRef, useState } from 'react';
import AmountField from '../../components/ui/AmountField.jsx';
import Field from '../../components/ui/Field.jsx';
import Select from '../../components/ui/Select.jsx';
import { isValidDate, todayInBogota } from '../../domain/shared/dates.js';
import { consistencyWarnings, sortTankings } from '../../domain/tankings/calculations.js';
import { validateTanking } from '../../domain/tankings/validations.js';
import { formatDate, formatKm } from '../../lib/formatters.js';
import { vehicleLabel } from '../vehicles/labels.js';
import Odometer from './Odometer.jsx';

const warningTexts = {
  'menor-que-anterior': 'Es menor que el kilometraje anterior.',
  'mayor-que-siguiente': 'Es mayor que el kilometraje del registro siguiente.',
  'salto-grande': 'Hay un salto de más de 2.000 km con un registro vecino.',
};

// Tramo respecto al último tanqueo anterior a la fecha elegida.
function Segment({ odometer, date, others }) {
  const previous = sortTankings(others.filter((other) => other.date <= date)).at(-1);
  if (!previous) return null;
  const distance = odometer === '' ? null : Number(odometer) - previous.odometer;
  return (
    <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-suave">
      <span>
        Anterior: {formatKm(previous.odometer)}, el {formatDate(previous.date)}
      </span>
      {distance !== null && (
        <strong
          className={`ml-auto text-2xl whitespace-nowrap ${distance < 0 ? 'text-alerta' : 'text-acento'}`}
        >
          {formatKm(distance)}
        </strong>
      )}
    </p>
  );
}

export default function TankingForm(props) {
  const { initial, others, onSubmit, submitLabel, secondary, vehicles, idOf } = props;
  const [values, setValues] = useState({
    date: todayInBogota(),
    odometer: '',
    amount: '',
    ...initial,
  });
  const [errors, setErrors] = useState({});
  const [warnings, setWarnings] = useState([]);
  const [failure, setFailure] = useState(null);
  const [saving, setSaving] = useState(false);
  const running = useRef(false);
  // Solo se compara contra los tanqueos del vehículo al que pertenece.
  const neighbours = others.filter(
    (other) => other.id !== initial?.id && (!vehicles || idOf(other) === values.vehicleId),
  );

  function change(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setWarnings([]);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (running.current) return;
    const result = validateTanking(values, { today: todayInBogota() });
    setErrors(result.errors);
    setFailure(null);
    if (!result.value) return;

    // El primer envío con un dato raro solo avisa; el segundo lo guarda tal cual.
    if (warnings.length === 0) {
      const found = consistencyWarnings({ ...result.value, id: initial?.id }, neighbours);
      if (found.length > 0) {
        setWarnings(found);
        return;
      }
    }

    running.current = true;
    setSaving(true);
    try {
      await onSubmit(
        vehicles && values.vehicleId
          ? { ...result.value, vehicleId: values.vehicleId }
          : result.value,
      );
    } catch (error) {
      console.warn(error);
      setFailure(
        error.code === 'conexion'
          ? 'No se pudo guardar: no hay conexión.'
          : 'No se pudo guardar. Inténtalo de nuevo.',
      );
    } finally {
      running.current = false;
      setSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      {vehicles && (
        <Select
          label="Pertenece a"
          value={values.vehicleId}
          onChange={(vehicleId) => change('vehicleId', vehicleId)}
          options={vehicles.map((v) => ({ value: v.id, label: vehicleLabel(v) }))}
        />
      )}
      <Odometer
        value={values.odometer}
        error={errors.odometer}
        onChange={(odometer) => change('odometer', odometer)}
      />
      {isValidDate(values.date) && (
        <Segment odometer={values.odometer} date={values.date} others={neighbours} />
      )}
      <AmountField
        label="Valor pagado"
        icon={Banknote}
        placeholder="$"
        value={values.amount}
        error={errors.amount}
        onChange={(amount) => change('amount', amount)}
      />
      <Field
        label="Fecha"
        icon={Calendar}
        type="date"
        max={todayInBogota()}
        value={values.date}
        error={errors.date}
        onChange={(event) => change('date', event.target.value)}
      />
      {warnings.length > 0 && (
        <div role="alert" className="rounded-xl border border-alerta p-3 text-alerta">
          {warnings.map((warning) => (
            <p key={warning}>{warningTexts[warning]}</p>
          ))}
          <p>Revisa el dato antes de guardar.</p>
        </div>
      )}
      {failure && (
        <p role="alert" className="text-alerta">
          {failure}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className="btn btn-primario flex-1">
          <Fuel aria-hidden="true" size={20} />
          {saving ? 'Guardando…' : warnings.length > 0 ? 'Guardar de todos modos' : submitLabel}
        </button>
        <fieldset disabled={saving} className="contents">
          {secondary}
        </fieldset>
      </div>
    </form>
  );
}
