import { CloudUpload, WifiOff } from 'lucide-react';
import { Link } from 'react-router';
import { useTankings } from './useTankings.js';

const banner = 'mb-3 flex min-h-11 items-center gap-2 rounded-xl border border-linea bg-panel px-3';

export default function StatusBanners() {
  // Los avisos cuentan la cola completa: nada queda escondido por cambiar de vehículo.
  const { online, queue, vehicle, vehicles, idOf, choose } = useTankings();
  const attention = queue.filter((item) => item.status === 'atencion');
  const waiting = queue.filter((item) => item.status !== 'atencion');

  // Nombra los otros vehículos con envíos y, al tocar, lleva al primero.
  function others(items) {
    if (!vehicle) return [];
    const ids = new Set(items.map((item) => idOf(item.tanking)));
    return (vehicles ?? []).filter((v) => ids.has(v.id) && v.id !== vehicle.id);
  }

  const link = (items, text, className) => {
    if (items.length === 0) return null;
    const elsewhere = others(items);
    const onlyElsewhere = vehicle && items.every((item) => idOf(item.tanking) !== vehicle.id);
    return (
      <Link
        to="/historial"
        className={`${banner} ${className}`}
        onClick={() => onlyElsewhere && elsewhere.length > 0 && choose(elsewhere[0].id)}
      >
        {text.icon}
        {items.length} {plural(items.length)} {text.label}
        {elsewhere.length > 0 && ` (${elsewhere.map((v) => v.name).join(', ')})`}
      </Link>
    );
  };
  const plural = (n) => (n === 1 ? 'tanqueo' : 'tanqueos');

  return (
    <>
      {!online && (
        <p role="status" className={banner}>
          <WifiOff aria-hidden="true" size={20} />
          Sin conexión: te mostramos lo último que viste.
        </p>
      )}
      {link(
        waiting,
        { icon: <CloudUpload aria-hidden="true" size={20} />, label: 'por enviar' },
        'text-acento',
      )}
      {link(attention, { label: 'por revisar' }, 'border-alerta text-alerta')}
    </>
  );
}
