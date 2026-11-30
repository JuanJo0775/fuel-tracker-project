import { useRef, useState } from 'react';
import { errorMessage } from './messages.js';

// Evita envíos dobles y traduce el error de la operación.
export function useSubmit() {
  const running = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  async function submit(operation) {
    if (running.current) return false;
    running.current = true;
    setPending(true);
    setError(null);
    try {
      await operation();
      return true;
    } catch (failure) {
      if (import.meta.env.DEV) console.error(failure);
      setError(errorMessage(failure));
      return false;
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  return { pending, error, submit };
}
