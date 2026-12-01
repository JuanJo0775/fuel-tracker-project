import { isIosInApp } from './platform.js';

export default function IosSteps() {
  return (
    <ol className="list-decimal pl-5 text-suave">
      {isIosInApp() && <li>Abre esta página en Safari.</li>}
      <li>Toca «Compartir».</li>
      <li>Elige «Añadir a pantalla de inicio».</li>
      <li>Confirma con «Añadir».</li>
    </ol>
  );
}
