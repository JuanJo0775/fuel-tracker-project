import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.jsx';
import { createAuthRepository } from './infrastructure/supabase/authRepository.js';
import { createSupabaseClient } from './infrastructure/supabase/client.js';
import { ConfigError, readConfig } from './infrastructure/supabase/config.js';
import './styles/index.css';

function buildApp() {
  try {
    const client = createSupabaseClient(readConfig(import.meta.env));
    return <App repository={createAuthRepository(client)} />;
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
