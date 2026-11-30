// El navegador ofrece instalar una sola vez y muy pronto: se escucha desde la carga.
const listeners = new Set();

export const installPrompt = {
  current: null,
  subscribe(listener) {
    listeners.add(listener);
    listener(this.current);
    return () => listeners.delete(listener);
  },
  clear() {
    set(null);
  },
};

function set(value) {
  installPrompt.current = value;
  listeners.forEach((listener) => listener(value));
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  set(event);
});
