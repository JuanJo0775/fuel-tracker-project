import { Download, Share } from 'lucide-react';
import { useEffect, useState } from 'react';
import { installPrompt } from './installPrompt.js';

const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const isInstalled = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;

export default function InstallPanel() {
  const [prompt, setPrompt] = useState(installPrompt.current);

  useEffect(() => installPrompt.subscribe(setPrompt), []);

  if (isInstalled() || (!prompt && !isIos())) return null;

  return (
    <section aria-labelledby="instalar" className="rounded-2xl bg-panel p-4">
      <h2 id="instalar" className="mb-2 text-xl font-bold">
        Instalar la app
      </h2>
      {prompt ? (
        <button
          type="button"
          className="btn btn-primario"
          onClick={async () => {
            await prompt.prompt();
            installPrompt.clear();
          }}
        >
          <Download aria-hidden="true" size={20} />
          Instalar
        </button>
      ) : (
        <p className="flex items-start gap-2 text-suave">
          <Share aria-hidden="true" size={20} />
          En Safari, toca Compartir y luego «Añadir a pantalla de inicio».
        </p>
      )}
    </section>
  );
}
