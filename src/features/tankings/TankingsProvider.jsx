import { useEffect, useMemo, useState } from 'react';
import { LoadingScreen } from '../../components/ui/Loading.jsx';
import { useAuth } from '../auth/useAuth.js';
import { useOnline } from './useOnline.js';
import { TankingsContext } from './useTankings.js';

const RETRY_MS = 30_000;

export default function TankingsProvider({ createTankings, children }) {
  const userId = useAuth().session.user.id;
  const service = useMemo(() => createTankings(userId), [createTankings, userId]);
  const [state, setState] = useState(null);
  const online = useOnline();

  useEffect(() => service.subscribe(setState), [service]);

  // Al abrir, al recuperar la conexión y al volver a la app: refrescar y enviar.
  useEffect(() => {
    const refresh = () => service.load().then(service.sync);
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    refresh();
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [service]);

  const waiting = state?.pending.some((item) => item.status === 'pendiente');

  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setInterval(service.sync, RETRY_MS);
    return () => clearInterval(timer);
  }, [service, waiting]);

  if (!state) return <LoadingScreen />;

  return (
    <TankingsContext.Provider value={{ ...state, service, online }}>
      {children}
    </TankingsContext.Provider>
  );
}
