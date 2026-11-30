import Dialog from './Dialog.jsx';

export default function ConfirmDialog({ title, message, action, pending, onConfirm, onClose }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-suave">{message}</p>
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" className="btn btn-secundario" onClick={onClose}>
          Cancelar
        </button>
        <button type="button" className="btn btn-primario" disabled={pending} onClick={onConfirm}>
          {action}
        </button>
      </div>
    </Dialog>
  );
}
