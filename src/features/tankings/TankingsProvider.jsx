import { useEffect, useMemo, useState } from 'react';
import { chooseVehicle, vehicleIdOf } from '../../domain/vehicles/vehicles.js';
import { LoadingScreen } from '../../components/ui/Loading.jsx';
import { useAuth } from '../auth/useAuth.js';
import { useOnline } from './useOnline.js';
import { TankingsContext } from './useTankings.js';

const RETRY_MS = 30_000;

// El último vehículo usado es una comodidad de este dispositivo.
function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn('No se pudo recordar el vehículo', error);
  }
}

export default function TankingsProvider({ createTankings, children }) {
  const userId = useAuth().session.user.id;
  const service = useMemo(() => createTankings(userId), [createTankings, userId]);
  const [state, setState] = useState(null);
  const online = useOnline();
  const key = `fuel-tracker:vehiculo:${userId}`;
  const [remembered, setRemembered] = useState(() => read(key));
  const [viewing, setViewing] = useState(null); // Un archivado que se está consultando.
  const vehicle = chooseVehicle(state?.vehicles ?? [], { remembered, viewing });

  // Con uno solo se recuerda igual: al agregar otro no vuelve a preguntar.
  if (vehicle && !vehicle.archivedAt && vehicle.id !== remembered) setRemembered(vehicle.id);

  useEffect(() => {
    if (remembered) write(key, remembered);
  }, [key, remembered]);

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

  const vehicles = state.vehicles ?? [];
  const idOf = (tanking) => vehicleIdOf(tanking, vehicles);
  const mine = (tanking) => !vehicle || idOf(tanking) === vehicle.id;
  // Un envío de un vehículo que ya no existe se muestra en el actual, para poder reasignarlo.
  const orphan = (tanking) => vehicles.length > 0 && !vehicles.some((v) => v.id === idOf(tanking));

  function choose(id) {
    const picked = vehicles.find((other) => other.id === id);
    setViewing(picked?.archivedAt ? id : null);
    if (picked && !picked.archivedAt) setRemembered(id);
  }

  const value = {
    ...state,
    history: state.history.filter(mine),
    pending: state.pending.filter((item) => mine(item.tanking) || orphan(item.tanking)),
    allHistory: state.history,
    queue: state.pending,
    vehicle,
    choose,
    idOf,
    orphan,
    service,
    online,
  };

  return <TankingsContext.Provider value={value}>{children}</TankingsContext.Provider>;
}
