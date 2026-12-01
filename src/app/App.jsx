import { HashRouter } from 'react-router';
import AppearanceProvider from '../features/appearance/AppearanceProvider.jsx';
import AuthProvider from '../features/auth/AuthProvider.jsx';
import CookieNotice from '../features/legal/CookieNotice.jsx';
import InstallCard from '../features/pwa/InstallCard.jsx';
import AppRoutes from './routes.jsx';

export default function App({ repository, createTankings }) {
  return (
    <AppearanceProvider>
      <AuthProvider repository={repository}>
        <HashRouter>
          <AppRoutes createTankings={createTankings} />
          <CookieNotice />
          <InstallCard />
        </HashRouter>
      </AuthProvider>
    </AppearanceProvider>
  );
}
