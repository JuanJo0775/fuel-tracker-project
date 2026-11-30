import { useId } from 'react';

export default function Field({ label, icon: Icon, error, trailing, ...input }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-2 text-suave">
        {Icon && <Icon aria-hidden="true" size={20} />}
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="campo"
          {...input}
        />
        {trailing}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-alerta">
          {error}
        </p>
      )}
    </div>
  );
}
