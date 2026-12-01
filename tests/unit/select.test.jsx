import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, test, vi } from 'vitest';
import Select from '../../src/components/ui/Select.jsx';

const options = [
  { value: '', label: 'Todos' },
  { value: '01', label: 'Enero' },
  { value: '02', label: 'Febrero' },
  { value: '03', label: 'Marzo' },
];

function setup(props = {}) {
  const changes = vi.fn();
  function Host() {
    const [value, setValue] = useState('');
    return (
      <Select
        label="Mes"
        value={value}
        options={options}
        onChange={(next) => {
          changes(next);
          setValue(next);
        }}
        {...props}
      />
    );
  }
  render(<Host />);
  return { changes, box: screen.getByRole('combobox', { name: 'Mes' }) };
}
const key = (element, name) => fireEvent.keyDown(element, { key: name });
const active = (box) => document.getElementById(box.getAttribute('aria-activedescendant'));

describe('selector', () => {
  test('muestra el valor y abre la lista al tocarlo', () => {
    const { box } = setup();
    expect(box).toHaveTextContent('Todos');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    fireEvent.click(box);
    expect(box).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByRole('option', { name: 'Todos' })).toHaveAttribute('aria-selected', 'true');
  });

  test('elige con un toque y se cierra', () => {
    const { box, changes } = setup();
    fireEvent.click(box);
    fireEvent.click(screen.getByRole('option', { name: 'Febrero' }));
    expect(changes).toHaveBeenCalledWith('02');
    expect(box).toHaveTextContent('Febrero');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  test('se maneja con el teclado', () => {
    const { box, changes } = setup();
    key(box, 'ArrowDown');
    expect(active(box)).toHaveTextContent('Todos');
    key(box, 'ArrowDown');
    key(box, 'ArrowDown');
    key(box, 'ArrowUp');
    expect(active(box)).toHaveTextContent('Enero');
    key(box, 'End');
    expect(active(box)).toHaveTextContent('Marzo');
    key(box, 'ArrowDown');
    expect(active(box)).toHaveTextContent('Marzo');
    key(box, 'Home');
    key(box, 'f');
    expect(active(box)).toHaveTextContent('Febrero');
    key(box, 'Enter');
    expect(changes).toHaveBeenCalledWith('02');
  });

  test('Escape y salir cierran sin cambiar, y Escape no llega a la ventana', () => {
    const outer = vi.fn();
    window.addEventListener('keydown', outer);
    const { box, changes } = setup();
    fireEvent.click(box);
    key(box, 'Escape');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(outer).not.toHaveBeenCalled();
    fireEvent.click(box);
    fireEvent.blur(box);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(changes).not.toHaveBeenCalled();
    window.removeEventListener('keydown', outer);
  });

  test('deshabilitado no se abre', () => {
    const { box } = setup({ disabled: true });
    fireEvent.click(box);
    expect(box).toBeDisabled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
