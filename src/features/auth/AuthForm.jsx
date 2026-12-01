import Brand, { Monogram } from '../../components/brand/Brand.jsx';

export default function AuthForm({
  title,
  brand = false,
  action,
  pendingText,
  pending,
  error,
  onSubmit,
  secondary,
  back,
  children,
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center p-5">
      {back}
      {brand ? (
        <h1 className="mb-4 flex flex-col items-center gap-3">
          <Monogram className="size-24" />
          <span className="text-3xl font-bold">
            Fuel <span className="text-acento">Tracker</span>
          </span>
        </h1>
      ) : (
        <>
          <Brand className="mb-6 text-xl" />
          <h1 className="mb-2 text-2xl font-bold">{title}</h1>
        </>
      )}
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        {children}
        {error && (
          <p role="alert" className="text-alerta">
            {error}
          </p>
        )}
        <button type="submit" disabled={pending} className="btn btn-primario w-full">
          {pending ? pendingText : action}
        </button>
        {secondary}
      </form>
    </main>
  );
}
