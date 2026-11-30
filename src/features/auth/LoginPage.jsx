import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import Field from '../../components/ui/Field.jsx';
import AuthForm from './AuthForm.jsx';
import { useAuth } from './useAuth.js';
import { useSubmit } from './useSubmit.js';

// Si el enlace del correo no abrió sesión, la URL conserva el código o el error.
function cameFromEmailLink() {
  const query = new URLSearchParams(window.location.search);
  return query.has('code') || query.has('error_description');
}

export default function LoginPage() {
  const { repository } = useAuth();
  const { pending, error, submit } = useSubmit();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [visible, setVisible] = useState(false);
  const Toggle = visible ? EyeOff : Eye;

  function handleSubmit() {
    const found = {
      email: email.trim() ? null : 'Escribe tu correo.',
      password: password ? null : 'Escribe tu contraseña.',
    };
    setErrors(found);
    if (found.email || found.password) return;
    submit(async () => {
      await repository.signIn(email.trim(), password);
      // El enlace del correo ya no importa: que el aviso no reaparezca al salir.
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    });
  }

  return (
    <AuthForm
      brand
      action="Entrar"
      pendingText="Entrando…"
      pending={pending}
      error={error}
      onSubmit={handleSubmit}
    >
      {cameFromEmailLink() && (
        <p className="text-alerta">
          El enlace no abrió la sesión. Ábrelo en el mismo navegador donde lo pediste, o pide uno
          nuevo.
        </p>
      )}
      <Field
        label="Correo"
        icon={Mail}
        type="email"
        autoComplete="username"
        value={email}
        error={errors.email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Field
        label="Contraseña"
        icon={Lock}
        type={visible ? 'text' : 'password'}
        trailing={
          <button
            type="button"
            className="btn-icono"
            aria-label={visible ? 'Ocultar la clave' : 'Mostrar la clave'}
            onClick={() => setVisible(!visible)}
          >
            <Toggle aria-hidden="true" size={22} />
          </button>
        }
        autoComplete="current-password"
        value={password}
        error={errors.password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Link to="/recuperar" className="block text-sm underline">
        Olvidé mi contraseña
      </Link>
    </AuthForm>
  );
}
