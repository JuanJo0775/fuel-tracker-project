// Nunca recarga sola: podría perderse lo que se está escribiendo.
export default function UpdatePrompt({ useRegister }) {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegister();

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      className="mx-auto flex max-w-xl items-center justify-between gap-3 border-b border-acento bg-panel px-4 py-2"
    >
      <span>Hay una versión nueva.</span>
      <button type="button" className="btn btn-primario" onClick={() => updateServiceWorker(true)}>
        Actualizar
      </button>
    </div>
  );
}
