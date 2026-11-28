import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/http/app.js';
import { createRepo } from '../../src/repo/memoryRepo.js';

const seed = () => ({
  usuarios: [
    { id: 'org-1', rol: 'organizador', alias: 'Org 1' },
    { id: 'org-2', rol: 'organizador', alias: 'Org 2' },
    { id: 'vol-1', rol: 'voluntario', alias: 'Vol 1', habilidades: ['diseño'], disponibilidad: [{ dia: 'sabado', inicio: '09:00', fin: '13:00' }] },
    { id: 'vol-2', rol: 'voluntario', alias: 'Vol 2', habilidades: ['diseño'], disponibilidad: [] },
  ],
  retos: [
    { id: 'parecido', titulo: 'Afiches', organizadorId: 'org-2', estado: 'PUBLICADO', cupo: 2, habilidades: ['diseño'], horario: { dia: 'domingo', inicio: '09:00', fin: '11:00' } },
  ],
});
const como = (id) => ({ 'X-User-Id': id });
const nuevoReto = {
  titulo: 'Mural en la escuela',
  cupo: 1,
  habilidades: ['diseño'],
  horario: { dia: 'sabado', inicio: '10:00', fin: '12:00' },
  criterioCierre: 'Foto del mural terminado',
};

describe('Integración del flujo principal (demo): publicar → recomendar → postular → aceptar → evidencia → cierre', () => {
  let app;
  beforeEach(() => {
    app = createApp({ repo: createRepo(seed()) });
  });

  it('recorre la demo completa: recomendación explicada, aceptación humana y cierre validado', async () => {
    const creado = await request(app).post('/api/retos').set(como('org-1')).send(nuevoReto);
    expect(creado.status).toBe(201);
    expect(creado.body.estado).toBe('BORRADOR');
    const id = creado.body.id;

    const antes = await request(app).get('/api/retos').set(como('vol-1'));
    expect(antes.body.map((r) => r.id)).not.toContain(id); // IMP-03 CA2: borrador fuera del catálogo

    const pub = await request(app).post(`/api/retos/${id}/publicar`).set(como('org-1'));
    expect(pub.body.estado).toBe('PUBLICADO');

    const recs = await request(app).get('/api/recomendaciones').set(como('vol-1'));
    const rec = recs.body.find((r) => r.retoId === id);
    expect(rec.razones).toContain('Habilidad coincidente: diseño'); // recomendación explicada

    const post = await request(app).post(`/api/retos/${id}/postulaciones`).set(como('vol-1'));
    expect(post.body.estado).toBe('PENDIENTE'); // la coincidencia no inscribe

    const acept = await request(app)
      .post(`/api/postulaciones/${post.body.id}/decision`)
      .set(como('org-1'))
      .send({ decision: 'ACEPTAR' });
    expect(acept.body.estado).toBe('CONFIRMADA'); // aceptación humana

    const ev = await request(app).post(`/api/retos/${id}/evidencias`).set(como('vol-1')).send({ descripcion: 'Mural pintado' });
    expect(ev.status).toBe(201);
    expect(ev.body.estado).toBe('PENDIENTE_REVISION');

    const lista = await request(app).get(`/api/retos/${id}/evidencias`).set(como('org-1'));
    expect(lista.body).toHaveLength(1);

    const cierre = await request(app).post(`/api/evidencias/${ev.body.id}/validar`).set(como('org-1')).send({ aprobar: true });
    expect(cierre.status).toBe(200);
    expect(cierre.body.evidencia.estado).toBe('APROBADA');
    expect(cierre.body.reto.estado).toBe('CERRADO'); // cierre validado
    expect(cierre.body.reto.historial.map((h) => h.estado)).toEqual(['BORRADOR', 'PUBLICADO', 'CERRADO']);
    expect(cierre.body.reto.historial.every((h) => typeof h.en === 'string')).toBe(true);
  });

  it('IMP-08: solo el organizador dueño valida el cierre; un voluntario sin confirmar no envía evidencia', async () => {
    const { body: reto } = await request(app).post('/api/retos').set(como('org-1')).send(nuevoReto);
    await request(app).post(`/api/retos/${reto.id}/publicar`).set(como('org-1'));

    const sinConfirmar = await request(app).post(`/api/retos/${reto.id}/evidencias`).set(como('vol-2')).send({ descripcion: 'x' });
    expect(sinConfirmar.status).toBe(403);

    const { body: p } = await request(app).post(`/api/retos/${reto.id}/postulaciones`).set(como('vol-1'));
    await request(app).post(`/api/postulaciones/${p.id}/decision`).set(como('org-1')).send({ decision: 'ACEPTAR' });
    const { body: ev } = await request(app).post(`/api/retos/${reto.id}/evidencias`).set(como('vol-1')).send({ descripcion: 'Listo' });

    const porVol = await request(app).post(`/api/evidencias/${ev.id}/validar`).set(como('vol-1')).send({ aprobar: true });
    expect(porVol.status).toBe(403);
    const porOtroOrg = await request(app).post(`/api/evidencias/${ev.id}/validar`).set(como('org-2')).send({ aprobar: true });
    expect(porOtroOrg.status).toBe(403);
    const verOtro = await request(app).get(`/api/retos/${reto.id}/evidencias`).set(como('org-2'));
    expect(verOtro.status).toBe(403);
    const sinBool = await request(app).post(`/api/evidencias/${ev.id}/validar`).set(como('org-1')).send({ aprobar: 'si' });
    expect(sinBool.status).toBe(422);
    const noExiste = await request(app).post('/api/evidencias/nada/validar').set(como('org-1')).send({ aprobar: true });
    expect(noExiste.status).toBe(404);
  });

  it('IMP-03: valida los datos al crear (422) y un voluntario no crea retos (403)', async () => {
    const mal = await request(app).post('/api/retos').set(como('org-1')).send({ ...nuevoReto, cupo: 0, criterioCierre: '' });
    expect(mal.status).toBe(422);
    expect(mal.body.errors.map((e) => e.pointer)).toEqual(expect.arrayContaining(['#/cupo', '#/criterioCierre']));

    const vol = await request(app).post('/api/retos').set(como('vol-1')).send(nuevoReto);
    expect(vol.status).toBe(403);
  });
});

describe('Integración IMP-10: panel de participación', () => {
  it('los totales coinciden con las postulaciones y el cierre registrados en el flujo', async () => {
    const app = createApp({ repo: createRepo(seed()) });
    const { body: reto } = await request(app).post('/api/retos').set(como('org-1')).send({ ...nuevoReto, cupo: 2 });
    await request(app).post(`/api/retos/${reto.id}/publicar`).set(como('org-1'));
    const { body: p1 } = await request(app).post(`/api/retos/${reto.id}/postulaciones`).set(como('vol-1'));
    await request(app).post(`/api/retos/${reto.id}/postulaciones`).set(como('vol-2'));
    await request(app).post(`/api/postulaciones/${p1.id}/decision`).set(como('org-1')).send({ decision: 'ACEPTAR' });

    const antes = await request(app).get('/api/panel').set(como('org-1'));
    expect(antes.status).toBe(200);
    expect(antes.body.totales).toEqual({ pendientes: 1, confirmadas: 1, cerradas: 0 });

    const { body: ev } = await request(app).post(`/api/retos/${reto.id}/evidencias`).set(como('vol-1')).send({ descripcion: 'Listo' });
    await request(app).post(`/api/evidencias/${ev.id}/validar`).set(como('org-1')).send({ aprobar: true });

    const despues = await request(app).get('/api/panel').set(como('org-1'));
    expect(despues.body.totales).toEqual({ pendientes: 1, confirmadas: 0, cerradas: 1 });
    expect(despues.body.porReto[0]).toMatchObject({ retoId: reto.id, estado: 'CERRADO', cerradas: 1 });

    const otroOrg = await request(app).get('/api/panel').set(como('org-2'));
    expect(otroOrg.body.porReto.map((r) => r.retoId)).toEqual(['parecido']); // solo ve sus retos

    const vol = await request(app).get('/api/panel').set(como('vol-1'));
    expect(vol.status).toBe(403);
  });
});

describe('Integración IMP-09 (cambio de requisito): cancelar y ofrecer alternativas sin inscripción automática', () => {
  let app;
  beforeEach(() => {
    app = createApp({ repo: createRepo(seed()) });
  });

  it('cancela, informa afectados y alternativas, no crea postulaciones y bloquea nuevas', async () => {
    const { body: reto } = await request(app).post('/api/retos').set(como('org-1')).send({ ...nuevoReto, cupo: 3 });
    await request(app).post(`/api/retos/${reto.id}/publicar`).set(como('org-1'));
    await request(app).post(`/api/retos/${reto.id}/postulaciones`).set(como('vol-1'));

    const otroOrg = await request(app).post(`/api/retos/${reto.id}/cancelar`).set(como('org-2'));
    expect(otroOrg.status).toBe(403);

    const c = await request(app).post(`/api/retos/${reto.id}/cancelar`).set(como('org-1')).send({ motivo: 'Lluvia' });
    expect(c.status).toBe(200);
    expect(c.body.reto.estado).toBe('CANCELADO');
    expect(c.body.reto.historial.at(-1)).toMatchObject({ estado: 'CANCELADO', motivo: 'Lluvia' });
    expect(c.body.afectados).toEqual(['vol-1']);
    expect(c.body.alternativas.map((a) => a.retoId)).toEqual(['parecido']);
    expect(c.body.alternativas[0].razones).toContain('Misma habilidad: diseño');

    const mias = await request(app).get('/api/mis-postulaciones').set(como('vol-1'));
    expect(mias.body.map((p) => p.retoId)).toEqual([reto.id]); // no se postuló a la alternativa; historial intacto

    const alts = await request(app).get(`/api/retos/${reto.id}/alternativas`).set(como('vol-1'));
    expect(alts.body.map((a) => a.retoId)).toEqual(['parecido']);

    const nueva = await request(app).post(`/api/retos/${reto.id}/postulaciones`).set(como('vol-2'));
    expect(nueva.status).toBe(409);

    const otraVez = await request(app).post(`/api/retos/${reto.id}/cancelar`).set(como('org-1'));
    expect(otraVez.status).toBe(409);
  });

  it('un reto que no está cancelado no tiene alternativas', async () => {
    const alts = await request(app).get('/api/retos/parecido/alternativas').set(como('vol-1'));
    expect(alts.body).toEqual([]);
  });
});
