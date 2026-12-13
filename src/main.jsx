import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useRegisterSW } from 'virtual:pwa-register/react';
import App from './app/App.jsx';
import { createTankingService } from './application/tankings/tankingService.js';
import { createLocalStore } from './infrastructure/local/localStore.js';
import { createAuthRepository } from './infrastructure/supabase/authRepository.js';
import { createSupabaseClient } from './infrastructure/supabase/client.js';
import { ConfigError, readConfig } from './infrastructure/supabase/config.js';
import { createTankingRepository } from './infrastructure/supabase/tankingRepository.js';
import { createVehicleRepository } from './infrastructure/supabase/vehicleRepository.js';
import UpdatePrompt from './features/pwa/UpdatePrompt.jsx';
import './styles/index.css';

function buildApp() {
  try {
    const client = createSupabaseClient(readConfig(import.meta.env));
    const repository = createTankingRepository(client);
    const store = createLocalStore();
    const vehicleRepository = createVehicleRepository(client);
    const createTankings = (userId) =>
      createTankingService({ repository, vehicleRepository, store, userId });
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

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <UpdatePrompt useRegister={useRegisterSW} />
    {buildApp()}
  </StrictMode>,
);
