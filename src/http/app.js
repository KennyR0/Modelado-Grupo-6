import express from 'express';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRepo } from '../repo/memoryRepo.js';
import { loadSeed } from '../repo/seed.js';
import { demoAuth } from './auth.js';
import { errorHandler, notFound } from './errorHandler.js';
import { rutasPostulaciones } from './rutas/postulaciones.js';
import { rutasVoluntario } from './rutas/voluntario.js';
import { rutasOrganizador } from './rutas/organizador.js';

const { version } = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
);

export function createApp({ repo = createRepo(loadSeed()) } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());
  app.use(express.static(fileURLToPath(new URL('../../public', import.meta.url))));

  app.get('/health', (req, res) =>
    res.json({
      status: 'ok',
      version,
      commit: process.env.RENDER_GIT_COMMIT ?? process.env.GIT_SHA ?? 'local',
    }),
  );

  // Perfiles ficticios para el selector "Ver como" (sin datos de contacto).
  app.get('/api/demo-usuarios', (req, res) =>
    res.json([...repo.usuarios.values()].map(({ id, rol, alias }) => ({ id, rol, alias }))),
  );

  // A partir de aquí toda la API requiere un usuario demo.
  app.use('/api', demoAuth(repo));
  app.get('/api/yo', (req, res) => res.json(req.user));
  app.use('/api', rutasPostulaciones(repo));
  app.use('/api', rutasVoluntario(repo));
  app.use('/api', rutasOrganizador(repo));

  app.use('/api', notFound);
  app.use(errorHandler);
  return app;
}
