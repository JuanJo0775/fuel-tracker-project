import { useLayoutEffect, useRef } from 'react';
import { editAmount } from '../../lib/amountText.js';
import Field from './Field.jsx';

export default function AmountField({ value, onChange, ...field }) {
  const input = useRef(null);
  const caret = useRef(null);

  // Se repone el cursor después de reescribir el texto con sus puntos.
  useLayoutEffect(() => {
    if (caret.current === null) return;
    input.current.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [value]);

  return (
    <Field
      {...field}
      ref={input}
      inputMode="decimal"
      autoComplete="off"
      value={value}
      onChange={(event) => {
        const { target, nativeEvent } = event;
        const result = editAmount(target.value, target.selectionStart ?? target.value.length, {
          data: nativeEvent.data,
          inputType: nativeEvent.inputType,
          previous: value,
        });
        caret.current = result.caret;
        onChange(result.text);
      }}
    />
  );
}
