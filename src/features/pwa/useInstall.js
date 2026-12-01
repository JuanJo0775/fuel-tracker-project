import { useEffect, useState } from 'react';
import { installPrompt } from './installPrompt.js';
import { device, isInstalled } from './platform.js';

export function useInstall() {
  const [prompt, setPrompt] = useState(installPrompt.current);

  useEffect(() => installPrompt.subscribe(setPrompt), []);

  const installed = isInstalled();
  return {
    installed,
    ios: device() === 'ios',
    canPrompt: !installed && Boolean(prompt),
    // El navegador solo deja usar el diálogo una vez.
    async install() {
      await prompt.prompt();
      installPrompt.clear();
    },
  };
}
