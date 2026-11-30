import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './useAuth.js';

export default function RequireAuth() {
  const { status } = useAuth();
  const { pathname } = useLocation();

  if (status === 'sin-sesion') return <Navigate to="/entrar" replace />;
  if (status === 'recuperacion' && pathname !== '/nueva-clave') {
    return <Navigate to="/nueva-clave" replace />;
  }
  return <Outlet />;
}
