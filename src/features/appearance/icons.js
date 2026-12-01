import { ACCENTS } from './preferences.js';

// Azul usa los archivos base; los demás colores tienen los suyos en icons/.
export function iconFiles(color) {
  if (color === 'azul') {
    return {
      tab: 'icon.svg',
      apple: 'apple-touch-icon.png',
      small: 'icon-192.png',
      large: 'icon-512.png',
      manifest: 'manifest.webmanifest',
    };
  }
  return {
    tab: `icons/${color}.svg`,
    apple: `icons/${color}-180.png`,
    small: `icons/${color}-192.png`,
    large: `icons/${color}-512.png`,
    manifest: `manifest-${color}.webmanifest`,
  };
}

// Un manifiesto por color: el icono instalado es el del color elegido en ese momento.
export const colorManifests = (base) =>
  ACCENTS.filter((color) => color !== 'azul').map((color) => {
    const files = iconFiles(color);
    return {
      file: files.manifest,
      manifest: {
        ...base,
        icons: [
          { src: files.small, sizes: '192x192', type: 'image/png' },
          { src: files.large, sizes: '512x512', type: 'image/png' },
          { src: files.large, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    };
  });

export function applyIcons(color, base) {
  const files = iconFiles(color);
  for (const [rel, file] of [
    ['icon', files.tab],
    ['apple-touch-icon', files.apple],
    ['manifest', files.manifest],
  ]) {
    const link = document.querySelector(`link[rel="${rel}"]`);
    if (link && link.getAttribute('href') !== base + file) link.setAttribute('href', base + file);
  }
}
