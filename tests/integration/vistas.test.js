import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/http/app.js';

// RNF accesibilidad básica: comprobación automática mínima del HTML servido.
// La revisión manual con teclado y lector de pantalla se registra en docs/a11y-checklist.md.
describe('RNF accesibilidad: vistas HTML', () => {
  const app = createApp();

  for (const ruta of ['/', '/organizador.html']) {
    it(`${ruta} declara idioma, título, salto al contenido y regiones de estado`, async () => {
      const res = await request(app).get(ruta);
      expect(res.status).toBe(200);
      expect(res.type).toBe('text/html');
      const html = res.text;
      expect(html).toContain('<html lang="es">');
      expect(html).toMatch(/<title>[^<]+<\/title>/);
      expect(html).toContain('href="#contenido"');
      expect(html).toContain('role="alert"');
      expect(html).toContain('role="status"');
    });

    it(`${ruta}: cada input, select y textarea con id tiene su <label for>`, async () => {
      const html = (await request(app).get(ruta)).text;
      const ids = [...html.matchAll(/<(?:input|select|textarea)[^>]*\sid="([^"]+)"/g)].map((m) => m[1]);
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) expect(html).toContain(`for="${id}"`);
    });
  }
});
