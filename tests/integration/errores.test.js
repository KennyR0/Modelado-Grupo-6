import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createApp } from '../../src/http/app.js';
import { createRepo } from '../../src/repo/memoryRepo.js';
import { demoAuth, requireRole } from '../../src/http/auth.js';
import { errorHandler } from '../../src/http/errorHandler.js';

const repo = () =>
  createRepo({
    usuarios: [
      { id: 'org-1', rol: 'organizador', alias: 'Org' },
      { id: 'vol-1', rol: 'voluntario', alias: 'Vol' },
    ],
  });

describe('RNF control de acceso (identidad simulada)', () => {
  it('sin X-User-Id responde 401 problem+json', async () => {
    const res = await request(createApp({ repo: repo() })).get('/api/yo');
    expect(res.status).toBe(401);
    expect(res.type).toBe('application/problem+json');
    expect(res.body).toMatchObject({ status: 401, type: '/problems/unauthenticated', instance: '/api/yo' });
  });

  it('con un usuario demo válido devuelve su perfil', async () => {
    const res = await request(createApp({ repo: repo() })).get('/api/yo').set('X-User-Id', 'vol-1');
    expect(res.status).toBe(200);
    expect(res.body.rol).toBe('voluntario');
  });

  it('requireRole: un voluntario recibe 403 en una acción de organizador', async () => {
    const r = repo();
    const app = express();
    app.use(demoAuth(r));
    app.post('/solo-org', requireRole('organizador'), (req, res) => res.sendStatus(204));
    app.use(errorHandler);

    const vol = await request(app).post('/solo-org').set('X-User-Id', 'vol-1');
    expect(vol.status).toBe(403);
    expect(vol.body.type).toBe('/problems/forbidden-role');

    const org = await request(app).post('/solo-org').set('X-User-Id', 'org-1');
    expect(org.status).toBe(204);
  });
});

describe('RNF manejo de errores', () => {
  it('ruta inexistente de la API responde 404 problem+json', async () => {
    const res = await request(createApp({ repo: repo() })).get('/api/nada').set('X-User-Id', 'vol-1');
    expect(res.status).toBe(404);
    expect(res.body.type).toBe('/problems/not-found');
  });

  it('JSON mal formado responde 400 sin filtrar detalles internos', async () => {
    const res = await request(createApp({ repo: repo() }))
      .post('/api/yo')
      .set('X-User-Id', 'vol-1')
      .set('Content-Type', 'application/json')
      .send('{"roto":');
    expect(res.status).toBe(400);
    expect(res.body.type).toBe('/problems/bad-request');
  });

  it('un error inesperado responde 500 genérico (la traza solo va al log)', async () => {
    const app = express();
    app.get('/boom', () => {
      throw new Error('secreto interno');
    });
    app.use(errorHandler);
    const original = console.error;
    console.error = () => {};
    const res = await request(app).get('/boom');
    console.error = original;
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('secreto interno');
  });
});
