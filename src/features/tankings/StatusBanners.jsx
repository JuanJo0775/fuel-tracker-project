import { CloudUpload, WifiOff } from 'lucide-react';
import { Link } from 'react-router';
import { useTankings } from './useTankings.js';

const banner = 'mb-3 flex min-h-11 items-center gap-2 rounded-xl border border-linea bg-panel px-3';

export default function StatusBanners() {
  const { online, pending } = useTankings();
  const attention = pending.filter((item) => item.status === 'atencion').length;
  const waiting = pending.length - attention;
  const plural = (n) => (n === 1 ? 'tanqueo' : 'tanqueos');

  return (
    <>
      {!online && (
        <p role="status" className={banner}>
          <WifiOff aria-hidden="true" size={20} />
          Sin conexión: te mostramos lo último que viste.
        </p>
      )}
      {waiting > 0 && (
        <Link to="/historial" className={`${banner} text-acento`}>
          <CloudUpload aria-hidden="true" size={20} />
          {waiting} {plural(waiting)} por enviar
        </Link>
      )}
      {attention > 0 && (
        <Link to="/historial" className={`${banner} border-alerta text-alerta`}>
          {attention} {plural(attention)} por revisar
        </Link>
      )}
    </>
  );
}
