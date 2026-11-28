import { describe, it, expect } from 'vitest';
import { enviarEvidencia, validarCierre } from '../../src/domain/cierre.js';

const reto = (over = {}) => ({
  id: 'r-1',
  titulo: 'Mural',
  organizadorId: 'org-1',
  estado: 'PUBLICADO',
  cupo: 2,
  criterioCierre: 'Foto del mural terminado',
  historial: [{ estado: 'BORRADOR' }, { estado: 'PUBLICADO' }],
  ...over,
});
const vol = (id = 'vol-1') => ({ id, rol: 'voluntario' });
const org = (id = 'org-1') => ({ id, rol: 'organizador' });
const confirmada = (voluntarioId = 'vol-1') => ({ retoId: 'r-1', voluntarioId, estado: 'CONFIRMADA' });
const evidencia = (over = {}) => ({ id: 'e-1', retoId: 'r-1', voluntarioId: 'vol-1', descripcion: 'Mural pintado', estado: 'PENDIENTE_REVISION', ...over });

describe('IMP-08 enviarEvidencia', () => {
  it('IMP-08 CA1: la evidencia de un voluntario confirmado queda PENDIENTE_REVISION', () => {
    const e = enviarEvidencia({ actor: vol(), reto: reto(), postulaciones: [confirmada()], descripcion: 'Mural pintado' });
    expect(e).toMatchObject({ retoId: 'r-1', voluntarioId: 'vol-1', estado: 'PENDIENTE_REVISION' });
  });

  it('IMP-08: un voluntario sin postulación confirmada no envía evidencia', () => {
    const pendiente = { ...confirmada(), estado: 'PENDIENTE' };
    expect(() => enviarEvidencia({ actor: vol(), reto: reto(), postulaciones: [pendiente], descripcion: 'x' })).toThrow(
      expect.objectContaining({ code: 'NO_AUTORIZADO' }),
    );
  });

  it('IMP-08: la evidencia necesita una descripción', () => {
    expect(() => enviarEvidencia({ actor: vol(), reto: reto(), postulaciones: [confirmada()], descripcion: '  ' })).toThrow(
      expect.objectContaining({ code: 'VALIDACION' }),
    );
  });
});

describe('IMP-08 validarCierre (regla: solo un organizador valida el cierre)', () => {
  it('IMP-08 CA2: el organizador dueño aprueba la evidencia y el reto queda CERRADO con historial', () => {
    const r = validarCierre({ actor: org(), reto: reto(), evidencia: evidencia(), aprobar: true });
    expect(r.evidencia.estado).toBe('APROBADA');
    expect(r.reto.estado).toBe('CERRADO');
    expect(r.reto.historial.map((h) => h.estado)).toEqual(['BORRADOR', 'PUBLICADO', 'CERRADO']);
  });

  it('IMP-08 CA2: un voluntario no puede validar el cierre, ni siquiera el de su propia evidencia', () => {
    expect(() => validarCierre({ actor: vol(), reto: reto(), evidencia: evidencia(), aprobar: true })).toThrow(
      expect.objectContaining({ code: 'NO_AUTORIZADO' }),
    );
  });

  it('IMP-08 CA2: otro organizador no valida el cierre de un reto ajeno', () => {
    expect(() => validarCierre({ actor: org('org-2'), reto: reto(), evidencia: evidencia(), aprobar: true })).toThrow(
      expect.objectContaining({ code: 'NO_AUTORIZADO' }),
    );
  });

  it('IMP-08: rechazar la evidencia no cierra el reto', () => {
    const r = validarCierre({ actor: org(), reto: reto(), evidencia: evidencia(), aprobar: false });
    expect(r.evidencia.estado).toBe('RECHAZADA');
    expect(r.reto.estado).toBe('PUBLICADO');
  });

  it('IMP-08: una evidencia ya revisada no se vuelve a validar', () => {
    expect(() =>
      validarCierre({ actor: org(), reto: reto(), evidencia: evidencia({ estado: 'APROBADA' }), aprobar: true }),
    ).toThrow(expect.objectContaining({ code: 'ESTADO_INVALIDO' }));
  });
});
