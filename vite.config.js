import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { colorManifests } from './src/features/appearance/icons.js';

const BASE = '/fuel-tracker-project/';

const manifest = {
  name: 'Fuel Tracker',
  short_name: 'Fuel Tracker',
  description: 'Control de combustible y kilometraje.',
  lang: 'es',
  display: 'standalone',
  display_override: ['standalone', 'minimal-ui'],
  id: '/fuel-tracker-project/',
  prefer_related_applications: false,
  shortcuts: [
    { name: 'Registrar tanqueo', url: '/fuel-tracker-project/#/registrar' },
    { name: 'Historial', url: '/fuel-tracker-project/#/historial' },
  ],
  background_color: '#141d26',
  theme_color: '#141d26',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

// Variantes del manifiesto para instalar con el icono del color elegido.
const manifestsByColor = {
  name: 'manifests-por-color',
  apply: 'build',
  generateBundle() {
    for (const variant of colorManifests({ ...manifest, start_url: BASE, scope: BASE })) {
      this.emitFile({
        type: 'asset',
        fileName: variant.file,
        source: JSON.stringify(variant.manifest),
      });
    }
  },
};

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    tailwindcss(),
    manifestsByColor,
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest,
      // Solo se guardan los archivos de la app. Las respuestas de Supabase no pasan por aquí.
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,woff2}'] },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
  },
});
