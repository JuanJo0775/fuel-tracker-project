import { Download } from 'lucide-react';
import { useState } from 'react';
import BackLink from '../../components/ui/BackLink.jsx';
import IosSteps from './IosSteps.jsx';
import { device } from './platform.js';
import { useInstall } from './useInstall.js';

const devices = [
  [
    'computador',
    'Computador',
    'Abre la app instalada, entra al menú de los tres puntos de su ventana y elige «Desinstalar Fuel Tracker».',
  ],
  [
    'android',
    'Android',
    'Mantén presionado el icono de Fuel Tracker y elige «Desinstalar» o arrástralo a esa opción.',
  ],
  [
    'ios',
    'iPhone o iPad',
    'Mantén presionado el icono, toca «Eliminar app» y confirma «Eliminar de la pantalla de inicio».',
  ],
];

export default function AppGuidePage() {
  const { installed, ios, canPrompt, install } = useInstall();
  const current = device();
  const [chosen, setChosen] = useState(current);
  const ordered = [...devices].sort((a, b) => (b[0] === current) - (a[0] === current));

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <BackLink fallback="/ajustes" />
        <h1 className="text-2xl font-bold">La app</h1>
      </div>
      {installed ? (
        <p className="rounded-2xl bg-panel p-4">
          Estás usando la app instalada en este dispositivo.
        </p>
      ) : (
        <section className="space-y-3 rounded-2xl bg-panel p-4">
          <h2 className="text-xl font-bold">Instalar</h2>
          {canPrompt && (
            <button type="button" className="btn btn-primario" onClick={install}>
              <Download aria-hidden="true" size={20} />
              Instalar Fuel Tracker
            </button>
          )}
          {ios ? (
            <IosSteps />
          ) : (
            !canPrompt && (
              <p className="text-suave">
                En el menú del navegador elige «Instalar app» o «Añadir a pantalla de inicio».
              </p>
            )
          )}
        </section>
      )}
      <section className="space-y-3 rounded-2xl bg-panel p-4">
        <h2 className="text-xl font-bold">Desinstalar</h2>
        <div role="group" aria-label="Elige tu dispositivo" className="flex flex-wrap gap-2">
          {ordered.map(([id, name]) => (
            <button
              key={id}
              type="button"
              aria-pressed={chosen === id}
              className="min-h-11 cursor-pointer rounded-full border border-linea px-4 aria-pressed:border-acento aria-pressed:font-bold"
              onClick={() => setChosen(id)}
            >
              {name}
              {id === current ? ' (este)' : ''}
            </button>
          ))}
        </div>
        <p className="text-suave">{devices.find(([id]) => id === chosen)[2]}</p>
        <p className="text-suave">Tus tanqueos ya enviados siguen en tu cuenta.</p>
      </section>
    </div>
  );
}
