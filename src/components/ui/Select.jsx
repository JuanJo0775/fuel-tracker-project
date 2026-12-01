import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useState } from 'react';

const OPEN_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', ' '];

// Lista desplegable propia: el foco se queda en el botón y la opción activa se anuncia.
export default function Select({ label, value, options, onChange, disabled }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = Math.max(
    options.findIndex((option) => option.value === value),
    0,
  );
  const optionId = (index) => `${id}-${index}`;

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active, id]);

  function show() {
    setActive(selected);
    setOpen(true);
  }

  function choose(index) {
    setOpen(false);
    if (options[index].value !== value) onChange(options[index].value);
  }

  // Salta a la siguiente opción que empiece por la letra escrita.
  function jump(letter) {
    const start = letter.toLocaleLowerCase('es');
    for (let step = 1; step <= options.length; step += 1) {
      const index = (active + step) % options.length;
      if (options[index].label.toLocaleLowerCase('es').startsWith(start)) return setActive(index);
    }
  }

  function onKeyDown(event) {
    const { key } = event;
    if (!open) {
      if (OPEN_KEYS.includes(key)) {
        event.preventDefault();
        show();
      }
      return;
    }
    if (key === 'Tab') return setOpen(false);
    event.preventDefault();
    if (key === 'Escape') {
      event.stopPropagation(); // No cierra también la ventana o aviso que haya detrás.
      setOpen(false);
    } else if (key === 'Enter' || key === ' ') choose(active);
    else if (key === 'ArrowDown') setActive(Math.min(active + 1, options.length - 1));
    else if (key === 'ArrowUp') setActive(Math.max(active - 1, 0));
    else if (key === 'Home') setActive(0);
    else if (key === 'End') setActive(options.length - 1);
    else if (key.length === 1) jump(key);
  }

  return (
    <div className="relative">
      <span id={`${id}-label`} className="mb-1 block text-sm text-suave">
        {label}
      </span>
      <button
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? optionId(active) : undefined}
        disabled={disabled}
        className="campo flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-50 aria-expanded:border-acento"
        onClick={() => (open ? setOpen(false) : show())}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      >
        <span className="truncate">{options[selected]?.label}</span>
        <ChevronDown
          aria-hidden="true"
          size={20}
          className={`shrink-0 text-acento ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="lista"
          // Evita que el botón pierda el foco antes de registrar el toque.
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={index === selected}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 aria-selected:font-bold aria-selected:text-acento ${index === active ? 'bg-fondo' : ''}`}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(index)}
            >
              {option.label}
              {index === selected && <Check aria-hidden="true" size={18} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
