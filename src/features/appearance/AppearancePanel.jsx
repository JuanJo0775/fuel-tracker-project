import { ACCENTS, MODES } from './preferences.js';
import { useAppearance } from './useAppearance.js';

const labels = {
  azul: 'Azul',
  turquesa: 'Turquesa',
  verde: 'Verde',
  violeta: 'Violeta',
  magenta: 'Magenta',
  rojo: 'Rojo',
  auto: 'Automático',
  claro: 'Claro',
  oscuro: 'Oscuro',
};

function Choice({ legend, name, options, value, onChange, swatch }) {
  return (
    <fieldset className="mt-3 min-w-0">
      <legend className="mb-2 text-suave">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-11 max-w-full cursor-pointer items-center gap-[min(0.5rem,2vw)] rounded-full border border-linea px-[min(1rem,3vw)] has-checked:border-acento has-checked:font-bold"
          >
            <input
              type="radio"
              name={name}
              checked={value === option}
              onChange={() => onChange(option)}
              className="accent-acento"
            />
            {swatch && (
              <span
                aria-hidden="true"
                data-color={option}
                data-modo="oscuro"
                className="size-4 rounded-full bg-[var(--acento)]"
              />
            )}
            {labels[option]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function AppearancePanel() {
  const { preferences, update } = useAppearance();

  return (
    <section aria-labelledby="apariencia" className="rounded-2xl bg-panel p-4">
      <h2 id="apariencia" className="text-xl font-bold">
        Apariencia
      </h2>
      <Choice
        legend="Color"
        name="color"
        options={ACCENTS}
        value={preferences.color}
        onChange={(color) => update({ color })}
        swatch
      />
      <Choice
        legend="Modo"
        name="modo"
        options={MODES}
        value={preferences.mode}
        onChange={(mode) => update({ mode })}
      />
    </section>
  );
}
