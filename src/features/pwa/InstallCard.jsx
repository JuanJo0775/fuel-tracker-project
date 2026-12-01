import { Download, Share } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useCookieNoticeDismissed } from '../legal/cookieNotice.js';
import IosSteps from './IosSteps.jsx';
import { device } from './platform.js';
import { useInstall } from './useInstall.js';

const DELAY_MS = 6000;
const HIDDEN_MS = 14 * 86_400_000;
const KEY = 'fuel-tracker:instalar-oculto';

function recentlyHidden() {
  try {
    return Date.now() - Number(localStorage.getItem(KEY) ?? 0) < HIDDEN_MS;
  } catch {
    return false;
  }
}

export default function InstallCard() {
  const { installed, ios, canPrompt, install } = useInstall();
  const cookiesDone = useCookieNoticeDismissed();
  const { pathname } = useLocation();
  const [due, setDue] = useState(false);
  const [hidden, setHidden] = useState(recentlyHidden);
  const [steps, setSteps] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDue(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const visible =
    due && !hidden && !installed && cookiesDone && pathname !== '/registrar' && (canPrompt || ios);

  function dismiss() {
    setHidden(true);
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {
      // Sin almacenamiento, queda oculta hasta recargar.
    }
  }

  useEffect(() => {
    if (!visible) return undefined;
    const onKey = (event) => event.key === 'Escape' && dismiss();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible]);

  if (!visible) return null;

  const where = device() === 'computador' ? '' : ' en tu celular';
  const how = device() === 'computador' ? 'en su propia ventana' : 'como una app';

  return (
    <aside aria-label="Instalar la app" className="aviso flex-col items-stretch">
      <p>
        Instala Fuel Tracker{where} y ábrela {how}, sin buscar el enlace.
      </p>
      {steps && <IosSteps />}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-secundario" onClick={dismiss}>
          Ahora no
        </button>
        {canPrompt ? (
          <button
            type="button"
            className="btn btn-primario"
            onClick={async () => {
              await install();
              dismiss();
            }}
          >
            <Download aria-hidden="true" size={20} />
            Instalar Fuel Tracker
          </button>
        ) : (
          <button type="button" className="btn btn-primario" onClick={() => setSteps(true)}>
            <Share aria-hidden="true" size={20} />
            Cómo instalar
          </button>
        )}
      </div>
    </aside>
  );
}
