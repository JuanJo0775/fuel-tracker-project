export const isInstalled = () =>
  window.matchMedia?.('(display-mode: standalone)').matches === true ||
  navigator.standalone === true;

export function device() {
  const agent = navigator.userAgent;
  // El iPad moderno se presenta como Mac, pero tiene pantalla táctil.
  if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  return /Android/.test(agent) ? 'android' : 'computador';
}

// En iOS solo Safari instala bien: las vistas dentro de otras apps no pueden.
export const isIosInApp = () =>
  /CriOS|FxiOS|FBAN|FBAV|Instagram|WhatsApp/.test(navigator.userAgent);
