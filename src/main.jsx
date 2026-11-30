import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.jsx';
import { createTankingService } from './application/tankings/tankingService.js';
import { createLocalStore } from './infrastructure/local/localStore.js';
import { createAuthRepository } from './infrastructure/supabase/authRepository.js';
import { createSupabaseClient } from './infrastructure/supabase/client.js';
import { ConfigError, readConfig } from './infrastructure/supabase/config.js';
import { createTankingRepository } from './infrastructure/supabase/tankingRepository.js';
import './styles/index.css';

function buildApp() {
  try {
    const client = createSupabaseClient(readConfig(import.meta.env));
    const repository = createTankingRepository(client);
    const store = createLocalStore();
    const createTankings = (userId) => createTankingService({ repository, store, userId });
    return <App repository={createAuthRepository(client)} createTankings={createTankings} />;
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    console.error(error.message);
    return (
      <p role="alert" className="p-4">
        La aplicación no está configurada.
      </p>
    );
  }
}

createRoot(document.getElementById('root')).render(<StrictMode>{buildApp()}</StrictMode>);
