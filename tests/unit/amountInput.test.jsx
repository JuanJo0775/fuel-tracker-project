import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, test } from 'vitest';
import AmountField from '../../src/components/ui/AmountField.jsx';
import { editAmount } from '../../src/lib/amountText.js';

describe('valor con puntos automáticos', () => {
  test.each([
    ['1', '1'],
    ['1500', '1.500'],
    ['150000', '150.000'],
    ['1500000', '1.500.000'],
    ['150.0000', '1.500.000'],
    ['$ 150.000', '150.000'],
    ['150000,5', '150.000,5'],
    ['150000,567', '150.000,56'],
    ['1,2,3', '1,23'],
    ['007', '7'],
    ['0', '0'],
    [',5', '0,5'],
    ['abc', ''],
  ])('%j se muestra como %j', (typed, shown) => {
    expect(editAmount(typed, typed.length).text).toBe(shown);
  });

  test('conserva el cursor al insertar en medio', () => {
    // "15|0.000" tras escribir un 2.
    expect(editAmount('152|0.000'.replace('|', ''), 3)).toEqual({ text: '1.520.000', caret: 4 });
  });

  test('un punto escrito a mano es la coma decimal', () => {
    expect(editAmount('150.', 4, { data: '.' })).toEqual({ text: '150,', caret: 4 });
  });

  test('borrar un punto borra la cifra anterior', () => {
    // De "1.500" se borra el punto: queda "1500" con el cursor tras el 1.
    const result = editAmount('1500', 1, { previous: '1.500', inputType: 'deleteContentBackward' });
    expect(result).toEqual({ text: '500', caret: 0 });
  });

  function Host() {
    const [value, setValue] = useState('');
    return <AmountField label="Valor pagado" value={value} onChange={setValue} />;
  }

  test('formatea mientras se escribe y deja el cursor al final', () => {
    render(<Host />);
    const field = screen.getByLabelText('Valor pagado');
    fireEvent.change(field, { target: { value: '150000', selectionStart: 6 } });
    expect(field).toHaveValue('150.000');
    expect(field.selectionStart).toBe(7);
    expect(field).toHaveAttribute('inputmode', 'decimal');
  });
});
