// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { ACCENTS } from '../../src/features/appearance/preferences.js';

const css = readFileSync('src/styles/theme.css', 'utf8');
const variables = (selector) => {
  const block = css.split(selector + ' {')[1]?.split('}')[0];
  if (!block) throw new Error(`Falta ${selector}`);
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]),
  );
};

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

describe.each(['claro', 'oscuro'])('modo %s', (mode) => {
  test.each(ACCENTS)('el color %s se lee bien', (accent) => {
    const t = {
      ...variables(`[data-modo='${mode}']`),
      ...variables(`[data-color='${accent}'][data-modo='${mode}']`),
    };
    const pairs = ['tinta', 'suave', 'acento', 'alerta'].flatMap((color) =>
      ['fondo', 'panel'].map((background) => [color, background]),
    );
    pairs.push(['sobre-acento', 'acento']);
    const low = pairs.filter(([a, b]) => !(contrast(t[a], t[b]) >= 4.5));
    expect(low).toEqual([]);
  });
});
