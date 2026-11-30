import { Navigate, Route, Routes } from 'react-router';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';
import NewPasswordPage from '../features/auth/NewPasswordPage.jsx';
import RequireAuth from '../features/auth/RequireAuth.jsx';
import { useAuth } from '../features/auth/useAuth.js';
import HomePage from './HomePage.jsx';

export default function AppRoutes() {
  const { status } = useAuth();

  if (status === 'cargando') return <p className="p-4">Cargando…</p>;

  const publicOnly = (page) => (status === 'sin-sesion' ? page : <Navigate to="/" replace />);

  return (
    <Routes>
      <Route path="/entrar" element={publicOnly(<LoginPage />)} />
      <Route path="/recuperar" element={publicOnly(<ForgotPasswordPage />)} />
      <Route element={<RequireAuth />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/nueva-clave" element={<NewPasswordPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
