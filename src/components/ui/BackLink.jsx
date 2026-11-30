import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

// Vuelve a la pantalla anterior; si se entró directo, va a la indicada.
export default function BackLink({ fallback = '/' }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="mb-2 flex min-h-11 cursor-pointer items-center gap-2 text-suave"
      onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback))}
    >
      <ArrowLeft aria-hidden="true" size={20} />
      Volver
    </button>
  );
}
