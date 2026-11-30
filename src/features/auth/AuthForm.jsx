export default function AuthForm({
  title,
  action,
  pendingText,
  pending,
  error,
  onSubmit,
  children,
}) {
  return (
    <main className="mx-auto max-w-sm p-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <form
        noValidate
        className="mt-4 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        {children}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-slate-900 p-3 font-medium text-white disabled:opacity-50"
        >
          {pending ? pendingText : action}
        </button>
      </form>
    </main>
  );
}
