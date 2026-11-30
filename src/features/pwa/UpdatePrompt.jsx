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
      className="fixed inset-x-3 top-3 z-30 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-acento bg-panel p-3"
    >
      <span>Hay una versión nueva.</span>
      <button type="button" className="btn btn-primario" onClick={() => updateServiceWorker(true)}>
        Actualizar
      </button>
    </div>
  );
}
