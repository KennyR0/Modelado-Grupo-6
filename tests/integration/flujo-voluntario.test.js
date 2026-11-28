import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/http/app.js';
import { createRepo } from '../../src/repo/memoryRepo.js';

const seed = () => ({
  usuarios: [
    { id: 'org-1', rol: 'organizador', alias: 'Org 1' },
    {
      id: 'vol-1',
      rol: 'voluntario',
      alias: 'Vol 1',
      habilidades: ['diseño'],
      intereses: [],
      disponibilidad: [{ dia: 'sabado', inicio: '09:00', fin: '13:00' }],
    },
  ],
  retos: [
    { id: 'mural', titulo: 'Mural', organizadorId: 'org-1', estado: 'PUBLICADO', cupo: 2, habilidades: ['diseño'], horario: { dia: 'sabado', inicio: '10:00', fin: '12:00' } },
    { id: 'tutoria', titulo: 'Tutoría', organizadorId: 'org-1', estado: 'PUBLICADO', cupo: 1, habilidades: ['redacción'], horario: { dia: 'sabado', inicio: '11:00', fin: '13:00' } },
    { id: 'huerto', titulo: 'Huerto', organizadorId: 'org-1', estado: 'BORRADOR', cupo: 3, habilidades: ['diseño'], horario: { dia: 'domingo', inicio: '08:00', fin: '10:00' } },
  ],
});
const como = (id) => ({ 'X-User-Id': id });

describe('Integración del voluntario: perfil → catálogo → recomendación → aviso de choque → postular', () => {
  let app;
  beforeEach(() => {
    app = createApp({ repo: createRepo(seed()) });
  });

  it('IMP-01: actualiza el perfil y rechaza datos de contacto con 422 y punteros', async () => {
    const ok = await request(app)
      .put('/api/perfil')
      .set(como('vol-1'))
      .send({ habilidades: ['diseño', 'redacción'], intereses: ['educación'], disponibilidad: [{ dia: 'sabado', inicio: '09:00', fin: '13:00' }] });
    expect(ok.status).toBe(200);
    expect(ok.body.habilidades).toEqual(['diseño', 'redacción']);
    expect(ok.body).not.toHaveProperty('email');

    const mal = await request(app).put('/api/perfil').set(como('vol-1')).send({ habilidades: ['diseño'], email: 'ana@correo.com' });
    expect(mal.status).toBe(422);
    expect(mal.body.errors.map((e) => e.pointer)).toContain('#/email');

    const org = await request(app).put('/api/perfil').set(como('org-1')).send({ habilidades: ['x'] });
    expect(org.status).toBe(403);
  });

  it('IMP-02: el catálogo muestra solo publicados con cupo y filtra (incluido estado vacío)', async () => {
    const todos = await request(app).get('/api/retos').set(como('vol-1'));
    expect(todos.body.map((r) => r.id)).toEqual(['mural', 'tutoria']);

    const filtrado = await request(app).get('/api/retos?habilidad=redacción').set(como('vol-1'));
    expect(filtrado.body.map((r) => r.id)).toEqual(['tutoria']);

    const vacio = await request(app).get('/api/retos?dia=lunes').set(como('vol-1'));
    expect(vacio.status).toBe(200);
    expect(vacio.body).toEqual([]);

    const no = await request(app).get('/api/retos/nada').set(como('vol-1'));
    expect(no.status).toBe(404);
  });

  it('IMP-04: la recomendación explica coincidencias y no crea postulaciones', async () => {
    const recs = await request(app).get('/api/recomendaciones').set(como('vol-1'));
    expect(recs.status).toBe(200);
    expect(recs.body[0]).toMatchObject({ retoId: 'mural', razones: expect.arrayContaining(['Habilidad coincidente: diseño']) });

    const mias = await request(app).get('/api/mis-postulaciones').set(como('vol-1'));
    expect(mias.body).toEqual([]);
  });

  it('IMP-07: el choque se advierte antes de crear la solicitud y solo se postula si la persona confirma', async () => {
    const p1 = await request(app).post('/api/retos/mural/postulaciones').set(como('vol-1'));
    expect(p1.status).toBe(201);
    expect(p1.body.advertencias).toEqual([]);

    const previo = await request(app).get('/api/retos/tutoria/conflictos').set(como('vol-1'));
    expect(previo.body.map((c) => c.id)).toEqual(['mural']);

    const sinConfirmar = await request(app).post('/api/retos/tutoria/postulaciones').set(como('vol-1'));
    expect(sinConfirmar.status).toBe(409);
    expect(sinConfirmar.body.type).toBe('/problems/schedule-conflict');
    expect(sinConfirmar.body.errors[0].detail).toContain('Mural');

    const mias = await request(app).get('/api/mis-postulaciones').set(como('vol-1'));
    expect(mias.body).toHaveLength(1); // no se creó la segunda

    const confirmada = await request(app)
      .post('/api/retos/tutoria/postulaciones')
      .set(como('vol-1'))
      .send({ confirmarAunqueChoque: true });
    expect(confirmada.status).toBe(201);
    expect(confirmada.body.estado).toBe('PENDIENTE');
    expect(confirmada.body.advertencias[0]).toContain('Mural');

    const recs = await request(app).get('/api/recomendaciones').set(como('vol-1'));
    expect(recs.body.map((r) => r.retoId)).not.toContain('mural'); // ya postulado
  });
});
