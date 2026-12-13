import BackLink from '../../components/ui/BackLink.jsx';

const sections = [
  [
    'Qué se guarda',
    'Tus vehículos (nombre, placa, marca, modelo y año), los tanqueos que registras (fecha, kilometraje y valor) y el correo con el que entras. Se almacenan en Supabase y solo tu cuenta puede leerlos.',
  ],
  [
    'Cookies y almacenamiento en tu dispositivo',
    'La app no usa cookies propias de publicidad ni de seguimiento. En tu navegador guarda lo necesario para funcionar: la sesión, tu apariencia, que viste este aviso y la sugerencia de instalación, una copia de tu historial, los tanqueos por enviar y los archivos de la app para abrir sin conexión.',
  ],
  [
    'Cómo borrarlo',
    'Al cerrar sesión se borran la copia del historial y los envíos pendientes. Para quitar lo demás, borra los datos del sitio desde tu navegador.',
  ],
  ['Terceros', 'No hay analítica, anuncios ni venta de datos.'],
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl p-4">
      <BackLink />
      <h1 className="mb-4 text-2xl font-bold">Privacidad</h1>
      {sections.map(([title, text]) => (
        <section key={title} className="mb-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="text-suave">{text}</p>
        </section>
      ))}
    </main>
  );
}
