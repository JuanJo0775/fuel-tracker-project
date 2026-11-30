import { describe, expect, test } from 'vitest';
import { ConfigError, readConfig } from '../../../src/infrastructure/supabase/config.js';

const url = 'https://demo.supabase.co';
const jwt = (role) => `x.${btoa(JSON.stringify({ role }))}.y`;
const env = (key, address = url) => ({
  VITE_SUPABASE_URL: address,
  VITE_SUPABASE_ANON_KEY: key,
});

describe('readConfig', () => {
  test('devuelve la URL y la clave publicable', () => {
    expect(readConfig(env('sb_publishable_demo'))).toEqual({ url, key: 'sb_publishable_demo' });
    expect(readConfig(env(jwt('anon'))).key).toBe(jwt('anon'));
  });

  test.each([
    ['falta la URL', env('sb_publishable_demo', '')],
    ['falta la clave', env(undefined)],
    ['la clave es secreta', env('sb_secret_demo')],
    ['la clave es service_role', env(jwt('service_role'))],
    ['la clave es otra cosa, como una contraseña', env('no-es-una-clave')],
    ['la clave es un JWT sin rol anónimo', env(jwt('authenticated'))],
  ])('falla si %s', (_, values) => {
    expect(() => readConfig(values)).toThrow(ConfigError);
  });
});
