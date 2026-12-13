import { Navigate, Route, Routes } from 'react-router';
import AppShell from '../components/layout/AppShell.jsx';
import { LoadingScreen } from '../components/ui/Loading.jsx';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';
import NewPasswordPage from '../features/auth/NewPasswordPage.jsx';
import RequireAuth from '../features/auth/RequireAuth.jsx';
import { useAuth } from '../features/auth/useAuth.js';
import SummaryPage from '../features/dashboard/SummaryPage.jsx';
import PrivacyPage from '../features/legal/PrivacyPage.jsx';
import AppGuidePage from '../features/pwa/AppGuidePage.jsx';
import HistoryPage from '../features/history/HistoryPage.jsx';
import ImportPage from '../features/import-export/ImportPage.jsx';
import SettingsPage from '../features/settings/SettingsPage.jsx';
import RegisterPage from '../features/tankings/RegisterPage.jsx';
import TankingsProvider from '../features/tankings/TankingsProvider.jsx';
import VehicleGate from '../features/vehicles/VehicleGate.jsx';
import VehiclesPage from '../features/vehicles/VehiclesPage.jsx';

export default function AppRoutes({ createTankings }) {
  const { status } = useAuth();

  if (status === 'cargando') return <LoadingScreen />;

  const publicOnly = (page) => (status === 'sin-sesion' ? page : <Navigate to="/" replace />);

  return (
    <Routes>
      <Route path="/entrar" element={publicOnly(<LoginPage />)} />
      <Route path="/privacidad" element={<PrivacyPage />} />
      <Route path="/recuperar" element={publicOnly(<ForgotPasswordPage />)} />
      <Route element={<RequireAuth />}>
        <Route path="/nueva-clave" element={<NewPasswordPage />} />
        <Route
          element={
            <TankingsProvider createTankings={createTankings}>
              <AppShell />
            </TankingsProvider>
          }
        >
          <Route element={<VehicleGate />}>
            <Route path="/" element={<SummaryPage />} />
            <Route path="/registrar" element={<RegisterPage />} />
            <Route path="/historial" element={<HistoryPage />} />
            <Route path="/historial/importar" element={<ImportPage />} />
          </Route>
          <Route path="/ajustes/vehiculos" element={<VehiclesPage />} />
          <Route path="/ajustes" element={<SettingsPage />} />
          <Route path="/ajustes/app" element={<AppGuidePage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
