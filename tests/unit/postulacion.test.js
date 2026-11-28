import { describe, it, expect } from 'vitest';
import { postular, decidir } from '../../src/domain/postulacion.js';

const reto = (over = {}) => ({
  id: 'r-1',
  titulo: 'Pintar mural',
  organizadorId: 'org-1',
  estado: 'PUBLICADO',
  cupo: 2,
  ...over,
});
const vol = (id = 'vol-1') => ({ id, rol: 'voluntario' });
const org = (id = 'org-1') => ({ id, rol: 'organizador' });
const p = (voluntarioId, estado, retoId = 'r-1') => ({ id: `p-${voluntarioId}`, retoId, voluntarioId, estado });

describe('IMP-05 postular', () => {
  it('IMP-05 CA1: la postulación queda PENDIENTE de decisión humana (no inscribe automáticamente)', () => {
    const nueva = postular({ reto: reto(), voluntario: vol(), postulaciones: [] });
    expect(nueva).toMatchObject({ retoId: 'r-1', voluntarioId: 'vol-1', estado: 'PENDIENTE' });
  });

  it('IMP-05 CA2: rechaza una postulación duplicada del mismo voluntario', () => {
    expect(() =>
      postular({ reto: reto(), voluntario: vol(), postulaciones: [p('vol-1', 'PENDIENTE')] }),
    ).toThrow(expect.objectContaining({ code: 'POSTULACION_DUPLICADA' }));
  });

  it('IMP-05 CA2: rechaza postular si el cupo ya está lleno de confirmados', () => {
    const llenas = [p('vol-2', 'CONFIRMADA'), p('vol-3', 'CONFIRMADA')];
    expect(() => postular({ reto: reto(), voluntario: vol(), postulaciones: llenas })).toThrow(
      expect.objectContaining({ code: 'CUPO_LLENO' }),
    );
  });

  it('IMP-05: permite postular si solo hay pendientes o rechazadas (no ocupan cupo)', () => {
    const otras = [p('vol-2', 'PENDIENTE'), p('vol-3', 'RECHAZADA'), p('vol-4', 'CONFIRMADA')];
    expect(postular({ reto: reto(), voluntario: vol(), postulaciones: otras }).estado).toBe('PENDIENTE');
  });

  it('IMP-05: un reto que no está PUBLICADO no admite postulaciones', () => {
    for (const estado of ['BORRADOR', 'CANCELADO', 'CERRADO']) {
      expect(() => postular({ reto: reto({ estado }), voluntario: vol(), postulaciones: [] })).toThrow(
        expect.objectContaining({ code: 'ESTADO_INVALIDO' }),
      );
    }
  });
});

describe('IMP-06 decidir', () => {
  it('IMP-06 CA2: aceptar confirma la postulación cuando hay cupo', () => {
    const pendiente = p('vol-1', 'PENDIENTE');
    const r = decidir({ actor: org(), reto: reto(), postulacion: pendiente, postulaciones: [pendiente], decision: 'ACEPTAR' });
    expect(r.estado).toBe('CONFIRMADA');
  });

  it('IMP-06 CA2: aceptar falla si el cupo ya está lleno (la última plaza no se asigna dos veces)', () => {
    const pendiente = p('vol-1', 'PENDIENTE');
    const todas = [pendiente, p('vol-2', 'CONFIRMADA'), p('vol-3', 'CONFIRMADA')];
    expect(() =>
      decidir({ actor: org(), reto: reto(), postulacion: pendiente, postulaciones: todas, decision: 'ACEPTAR' }),
    ).toThrow(expect.objectContaining({ code: 'CUPO_LLENO' }));
  });

  it('IMP-06: rechazar siempre es posible y no ocupa cupo', () => {
    const pendiente = p('vol-1', 'PENDIENTE');
    const todas = [pendiente, p('vol-2', 'CONFIRMADA'), p('vol-3', 'CONFIRMADA')];
    const r = decidir({ actor: org(), reto: reto(), postulacion: pendiente, postulaciones: todas, decision: 'RECHAZAR' });
    expect(r.estado).toBe('RECHAZADA');
  });

  it('IMP-06 CA1: solo el organizador dueño del reto decide (voluntario u otro organizador → NO_AUTORIZADO)', () => {
    const pendiente = p('vol-1', 'PENDIENTE');
    for (const actor of [vol('vol-9'), org('org-2')]) {
      expect(() =>
        decidir({ actor, reto: reto(), postulacion: pendiente, postulaciones: [pendiente], decision: 'ACEPTAR' }),
      ).toThrow(expect.objectContaining({ code: 'NO_AUTORIZADO' }));
    }
  });

  it('IMP-06: una postulación ya decidida no se vuelve a decidir', () => {
    const confirmada = p('vol-1', 'CONFIRMADA');
    expect(() =>
      decidir({ actor: org(), reto: reto(), postulacion: confirmada, postulaciones: [confirmada], decision: 'RECHAZAR' }),
    ).toThrow(expect.objectContaining({ code: 'ESTADO_INVALIDO' }));
  });

  it('IMP-06: una decisión desconocida es un error de validación', () => {
    const pendiente = p('vol-1', 'PENDIENTE');
    expect(() =>
      decidir({ actor: org(), reto: reto(), postulacion: pendiente, postulaciones: [pendiente], decision: 'TAL VEZ' }),
    ).toThrow(expect.objectContaining({ code: 'VALIDACION' }));
  });
});
