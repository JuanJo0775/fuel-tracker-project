import { Link } from 'react-router';
import { dismissCookieNotice, useCookieNoticeDismissed } from './cookieNotice.js';

export default function CookieNotice() {
  if (useCookieNoticeDismissed()) return null;

  return (
    <aside aria-label="Aviso de cookies" className="aviso">
      <p className="min-w-[min(12rem,100%)] flex-1 text-sm">
        Solo usamos cookies y almacenamiento necesarios, sin publicidad ni seguimiento.{' '}
        <Link to="/privacidad" className="underline">
          Más información
        </Link>
      </p>
      <button type="button" className="btn btn-primario" onClick={dismissCookieNotice}>
        Entendido
      </button>
    </aside>
  );
}
