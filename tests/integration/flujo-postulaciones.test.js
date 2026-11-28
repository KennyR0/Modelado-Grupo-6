import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/http/app.js';
import { createRepo } from '../../src/repo/memoryRepo.js';

const seed = () => ({
  usuarios: [
    { id: 'org-1', rol: 'organizador', alias: 'Org 1' },
    { id: 'org-2', rol: 'organizador', alias: 'Org 2' },
    { id: 'vol-1', rol: 'voluntario', alias: 'Vol 1' },
    { id: 'vol-2', rol: 'voluntario', alias: 'Vol 2' },
  ],
  retos: [
    { id: 'r-1', titulo: 'Mural', organizadorId: 'org-1', estado: 'PUBLICADO', cupo: 1 },
    { id: 'r-b', titulo: 'Borrador', organizadorId: 'org-1', estado: 'BORRADOR', cupo: 1 },
  ],
});

describe('Integración IMP-05/06: postular → decidir (flujo principal)', () => {
  let app;
  beforeEach(() => {
    app = createApp({ repo: createRepo(seed()) });
  });
  const como = (id) => ({ 'X-User-Id': id });

  it('voluntario postula (PENDIENTE), organizador acepta (CONFIRMADA) y la última plaza no se asigna dos veces', async () => {
    const p1 = await request(app).post('/api/retos/r-1/postulaciones').set(como('vol-1'));
    expect(p1.status).toBe(201);
    expect(p1.body.estado).toBe('PENDIENTE');

    const p2 = await request(app).post('/api/retos/r-1/postulaciones').set(como('vol-2'));
    expect(p2.status).toBe(201);

    const lista = await request(app).get('/api/retos/r-1/postulaciones').set(como('org-1'));
    expect(lista.body.map((p) => p.estado)).toEqual(['PENDIENTE', 'PENDIENTE']);

    const ok = await request(app)
      .post(`/api/postulaciones/${p1.body.id}/decision`)
      .set(como('org-1'))
      .send({ decision: 'ACEPTAR' });
    expect(ok.status).toBe(200);
    expect(ok.body).toMatchObject({ estado: 'CONFIRMADA', decididaPor: 'org-1' });

    const lleno = await request(app)
      .post(`/api/postulaciones/${p2.body.id}/decision`)
      .set(como('org-1'))
      .send({ decision: 'ACEPTAR' });
    expect(lleno.status).toBe(409);
    expect(lleno.body.type).toBe('/problems/slots-full');

    const mias = await request(app).get('/api/mis-postulaciones').set(como('vol-1'));
    expect(mias.body).toHaveLength(1);
    expect(mias.body[0].estado).toBe('CONFIRMADA');
  });

  it('casos negativos: duplicado 409, borrador 409, reto inexistente 404, decisión inválida 422', async () => {
    await request(app).post('/api/retos/r-1/postulaciones').set(como('vol-1'));
    const dup = await request(app).post('/api/retos/r-1/postulaciones').set(como('vol-1'));
    expect(dup.status).toBe(409);
    expect(dup.body.type).toBe('/problems/duplicate-application');

    const borr = await request(app).post('/api/retos/r-b/postulaciones').set(como('vol-1'));
    expect(borr.status).toBe(409);

    const no = await request(app).post('/api/retos/nada/postulaciones').set(como('vol-1'));
    expect(no.status).toBe(404);

    const noPost = await request(app)
      .post('/api/postulaciones/nada/decision')
      .set(como('org-1'))
      .send({ decision: 'ACEPTAR' });
    expect(noPost.status).toBe(404);

    const lista = await request(app).get('/api/retos/r-1/postulaciones').set(como('org-1'));
    const inval = await request(app)
      .post(`/api/postulaciones/${lista.body[0].id}/decision`)
      .set(como('org-1'))
      .send({ decision: 'TAL VEZ' });
    expect(inval.status).toBe(422);
    expect(inval.body.errors[0].pointer).toBe('#/decision');
  });

  it('control de acceso: voluntario no decide (403), otro organizador no decide ni ve postulaciones (403)', async () => {
    const p = await request(app).post('/api/retos/r-1/postulaciones').set(como('vol-1'));
    const url = `/api/postulaciones/${p.body.id}/decision`;

    const porVol = await request(app).post(url).set(como('vol-2')).send({ decision: 'ACEPTAR' });
    expect(porVol.status).toBe(403);

    const porOtroOrg = await request(app).post(url).set(como('org-2')).send({ decision: 'ACEPTAR' });
    expect(porOtroOrg.status).toBe(403);

    const ver = await request(app).get('/api/retos/r-1/postulaciones').set(como('org-2'));
    expect(ver.status).toBe(403);

    const orgPostula = await request(app).post('/api/retos/r-1/postulaciones').set(como('org-1'));
    expect(orgPostula.status).toBe(403);
  });
});
