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

  function handleSubmit() {
    const found = {
      email: email.trim() ? null : 'Escribe tu correo.',
      password: password ? null : 'Escribe tu contraseña.',
    };
    setErrors(found);
    if (!found.email && !found.password) submit(() => repository.signIn(email.trim(), password));
  }

  return (
    <AuthForm
      title="Fuel Tracker"
      action="Entrar"
      pendingText="Entrando…"
      pending={pending}
      error={error}
      onSubmit={handleSubmit}
    >
      {cameFromEmailLink() && (
        <p className="text-sm text-amber-800">
          El enlace no abrió la sesión. Ábrelo en el mismo navegador donde lo pediste, o pide uno
          nuevo.
        </p>
      )}
      <Field
        label="Correo"
        type="email"
        autoComplete="username"
        value={email}
        error={errors.email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Field
        label="Contraseña"
        type="password"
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
