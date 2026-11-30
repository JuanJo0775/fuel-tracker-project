import { useState } from 'react';
import { Link } from 'react-router';
import Field from '../../components/ui/Field.jsx';
import AuthForm from './AuthForm.jsx';
import { useAuth } from './useAuth.js';
import { useSubmit } from './useSubmit.js';

export default function ForgotPasswordPage() {
  const { repository } = useAuth();
  const { pending, error, submit } = useSubmit();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    setSent(false);
    const missing = email.trim() ? null : 'Escribe tu correo.';
    setEmailError(missing);
    if (missing) return;
    const redirectTo = new URL(import.meta.env.BASE_URL, window.location.origin).href;
    setSent(await submit(() => repository.requestPasswordReset(email.trim(), redirectTo)));
  }

  return (
    <AuthForm
      title="Recuperar contraseña"
      action="Enviar enlace"
      pendingText="Enviando…"
      pending={pending}
      error={error}
      onSubmit={handleSubmit}
    >
      <Field
        label="Correo"
        type="email"
        autoComplete="username"
        value={email}
        error={emailError}
        onChange={(event) => setEmail(event.target.value)}
      />
      {sent && (
        <p role="status" className="text-sm text-green-800">
          Si el correo está registrado, recibirás un enlace. Ábrelo en este mismo navegador.
        </p>
      )}
      <Link to="/entrar" className="block text-sm underline">
        Volver al acceso
      </Link>
    </AuthForm>
  );
}
