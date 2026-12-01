import { useEffect, useState } from 'react';
import { applyIcons } from './icons.js';
import { readPreferences, savePreferences } from './preferences.js';
import { AppearanceContext } from './useAppearance.js';

const darkQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)');

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null; // Algunos navegadores lanzan al acceder en modo privado.
  }
}

export default function AppearanceProvider({ storage = browserStorage(), children }) {
  const [preferences, setPreferences] = useState(() => readPreferences(storage));
  const [systemDark, setSystemDark] = useState(() => darkQuery()?.matches ?? true);

  useEffect(() => {
    const query = darkQuery();
    const follow = (event) => setSystemDark(event.matches);
    query?.addEventListener('change', follow);
    return () => query?.removeEventListener('change', follow);
  }, []);

  useEffect(() => {
    const { color, mode } = preferences;
    const root = document.documentElement;
    root.dataset.color = color;
    applyIcons(color, import.meta.env.BASE_URL);
    root.dataset.modo = mode === 'auto' ? (systemDark ? 'oscuro' : 'claro') : mode;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', root.dataset.modo === 'oscuro' ? '#0d141b' : '#ffffff');
  }, [preferences, systemDark]);

  function update(changes) {
    setPreferences((current) => {
      const next = { ...current, ...changes };
      savePreferences(storage, next);
      return next;
    });
  }

  return (
    <AppearanceContext.Provider value={{ preferences, update }}>
      {children}
    </AppearanceContext.Provider>
  );
}
