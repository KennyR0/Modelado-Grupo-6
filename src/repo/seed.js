import { readFileSync } from 'node:fs';

/** Datos sintéticos (identidades ficticias, sin contacto). */
export function loadSeed() {
  return JSON.parse(readFileSync(new URL('./seed-data.json', import.meta.url), 'utf8'));
}
