import { useEffect, useId, useRef } from 'react';

export default function Dialog({ title, onClose, children }) {
  const id = useId();
  const panel = useRef(null);

  useEffect(() => {
    const before = document.activeElement;
    panel.current.focus();
    return () => before?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/60 p-3 min-[900px]:items-center">
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        onKeyDown={(event) => event.key === 'Escape' && onClose()}
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-linea bg-fondo p-5"
      >
        <h2 id={id} className="mb-3 text-xl font-bold">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
