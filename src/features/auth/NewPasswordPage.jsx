import { useState } from 'react';
import { Link } from 'react-router';
import BackLink from '../../components/ui/BackLink.jsx';
import Field from '../../components/ui/Field.jsx';
import AuthForm from './AuthForm.jsx';
import { useAuth } from './useAuth.js';
import { useSubmit } from './useSubmit.js';

const MIN_LENGTH = 8;

export default function NewPasswordPage() {
  const { repository, status } = useAuth();
  const { pending, error, submit } = useSubmit();
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  async function handleSubmit() {
    setSaved(false);
    const found = {
      password: password.length >= MIN_LENGTH ? null : `Usa al menos ${MIN_LENGTH} caracteres.`,
      repeated: password === repeated ? null : 'Las contraseñas no coinciden.',
    };
    setErrors(found);
    if (found.password || found.repeated) return;
    setSaved(await submit(() => repository.updatePassword(password)));
  }

  return (
    <AuthForm
      title="Nueva contraseña"
      back={status !== 'recuperacion' && <BackLink fallback="/ajustes" />}
      action="Guardar contraseña"
      pendingText="Guardando…"
      pending={pending}
      error={error}
      onSubmit={handleSubmit}
      secondary={
        status === 'recuperacion' && (
          <button
            type="button"
            className="btn btn-secundario w-full"
            onClick={() => submit(() => repository.signOut())}
          >
            Cerrar sesión
          </button>
        )
      }
    >
      <Field
        label="Nueva contraseña"
        type="password"
        autoComplete="new-password"
        value={password}
        error={errors.password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Field
        label="Repite la contraseña"
        type="password"
        autoComplete="new-password"
        value={repeated}
        error={errors.repeated}
        onChange={(event) => setRepeated(event.target.value)}
      />
      {saved && (
        <p role="status" className="text-acento">
          Contraseña actualizada.{' '}
          <Link to="/" className="underline">
            Ir al inicio
          </Link>
        </p>
      )}
    </AuthForm>
  );
}
