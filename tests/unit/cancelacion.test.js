import { describe, it, expect } from 'vitest';
import { cancelar } from '../../src/domain/reto.js';
import { alternativasPorCancelacion } from '../../src/domain/alternativas.js';
import { postular } from '../../src/domain/postulacion.js';

const org = (id = 'org-1') => ({ id, rol: 'organizador' });
const reto = (id, over = {}) => ({
  id,
  titulo: `Reto ${id}`,
  organizadorId: 'org-1',
  estado: 'PUBLICADO',
  cupo: 2,
  habilidades: ['diseño'],
  horario: { dia: 'sabado', inicio: '10:00', fin: '12:00' },
  historial: [{ estado: 'BORRADOR' }, { estado: 'PUBLICADO' }],
  ...over,
});

describe('IMP-09 cancelar (cambio de requisito)', () => {
  it('IMP-09 CA1: el organizador dueño cancela y el historial conserva las transiciones y el motivo', () => {
    const c = cancelar({ actor: org(), reto: reto('r-1'), motivo: 'Lluvia' });
    expect(c.estado).toBe('CANCELADO');
    expect(c.historial).toEqual([{ estado: 'BORRADOR' }, { estado: 'PUBLICADO' }, { estado: 'CANCELADO', motivo: 'Lluvia' }]);
  });

  it('IMP-09 CA1: un reto cancelado deja de admitir postulaciones', () => {
    const c = cancelar({ actor: org(), reto: reto('r-1') });
    expect(() => postular({ reto: c, voluntario: { id: 'vol-1' }, postulaciones: [] })).toThrow(
      expect.objectContaining({ code: 'ESTADO_INVALIDO' }),
    );
  });

  it('IMP-09: solo el organizador dueño cancela', () => {
    for (const actor of [org('org-2'), { id: 'vol-1', rol: 'voluntario' }]) {
      expect(() => cancelar({ actor, reto: reto('r-1') })).toThrow(expect.objectContaining({ code: 'NO_AUTORIZADO' }));
    }
  });

  it('IMP-09: un reto cerrado o ya cancelado no se cancela', () => {
    for (const estado of ['CERRADO', 'CANCELADO']) {
      expect(() => cancelar({ actor: org(), reto: reto('r-1', { estado }) })).toThrow(
        expect.objectContaining({ code: 'ESTADO_INVALIDO' }),
      );
    }
  });
});

describe('IMP-09 alternativasPorCancelacion', () => {
  const cancelado = reto('cancelado', { estado: 'CANCELADO' });
  const retos = [
    cancelado,
    reto('misma-habilidad', { horario: { dia: 'domingo', inicio: '08:00', fin: '10:00' } }),
    reto('mismo-dia', { habilidades: ['cocina'] }),
    reto('ambas'),
    reto('sin-relacion', { habilidades: ['cocina'], horario: { dia: 'lunes', inicio: '08:00', fin: '10:00' } }),
    reto('lleno', { cupo: 1 }),
    reto('borrador', { estado: 'BORRADOR' }),
  ];
  const postulaciones = [{ retoId: 'lleno', voluntarioId: 'vol-9', estado: 'CONFIRMADA' }];

  it('IMP-09: sugiere retos publicados con cupo que comparten habilidad o día, explicando por qué', () => {
    const alts = alternativasPorCancelacion({ cancelado, retos, postulaciones });
    expect(alts.map((a) => a.retoId)).toEqual(['ambas', 'misma-habilidad', 'mismo-dia']);
    expect(alts[0].razones).toEqual(['Misma habilidad: diseño', 'Mismo día: sabado']);
  });

  it('IMP-09 CA2: las alternativas no generan postulación ni inscripción', () => {
    const copia = structuredClone(postulaciones);
    const alts = alternativasPorCancelacion({ cancelado, retos, postulaciones });
    expect(postulaciones).toEqual(copia);
    for (const a of alts) expect(a).not.toHaveProperty('estado');
  });
});
