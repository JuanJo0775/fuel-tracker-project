import { HashRouter } from 'react-router';
import AuthProvider from '../features/auth/AuthProvider.jsx';
import AppRoutes from './routes.jsx';

export default function App({ repository }) {
  return (
    <AuthProvider repository={repository}>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
}
