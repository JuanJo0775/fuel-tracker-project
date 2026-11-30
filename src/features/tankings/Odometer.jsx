import { Gauge } from 'lucide-react';
import { useId } from 'react';

const DRUMS = 6;
const MAX_DIGITS = 7;

export default function Odometer({ value, error, onChange }) {
  const id = useId();
  const digits = value.padStart(DRUMS, '0');
  const empty = digits.length - value.length;

  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-center gap-2 text-suave">
        <Gauge aria-hidden="true" size={20} />
        Kilometraje del odómetro
      </label>
      <div className="odometro">
        <div className="rodillos" data-testid="rodillos" aria-hidden="true">
          {[...digits].map((digit, index) => (
            <span
              key={digits.length - index}
              className={index === digits.length - 1 ? 'unidad' : index < empty ? 'cero' : ''}
            >
              {digit}
            </span>
          ))}
        </div>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS))}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-alerta">
          {error}
        </p>
      )}
    </div>
  );
}
