import { describe, it, expect } from 'vitest';
import { panelDeParticipacion } from '../../src/domain/panel.js';

const org = (id = 'org-1') => ({ id, rol: 'organizador' });
const retos = [
  { id: 'a', titulo: 'Mural', organizadorId: 'org-1', estado: 'PUBLICADO' },
  { id: 'b', titulo: 'Huerto', organizadorId: 'org-1', estado: 'CERRADO' },
  { id: 'c', titulo: 'Ajeno', organizadorId: 'org-2', estado: 'PUBLICADO' },
];
const p = (retoId, voluntarioId, estado) => ({ retoId, voluntarioId, estado });
const postulaciones = [
  p('a', 'v1', 'PENDIENTE'),
  p('a', 'v2', 'CONFIRMADA'),
  p('a', 'v3', 'RECHAZADA'),
  p('b', 'v1', 'CONFIRMADA'),
  p('b', 'v4', 'CONFIRMADA'),
  p('c', 'v1', 'PENDIENTE'),
];

describe('IMP-10 panelDeParticipacion', () => {
  it('IMP-10 CA1: separa pendientes, confirmadas y cerradas de los retos del organizador', () => {
    const panel = panelDeParticipacion({ actor: org(), retos, postulaciones });
    expect(panel.totales).toEqual({ pendientes: 1, confirmadas: 1, cerradas: 2 });
  });

  it('IMP-10 CA2: los totales coinciden con los registros por reto y excluyen retos ajenos y rechazadas', () => {
    const panel = panelDeParticipacion({ actor: org(), retos, postulaciones });
    expect(panel.porReto).toEqual([
      { retoId: 'a', titulo: 'Mural', estado: 'PUBLICADO', pendientes: 1, confirmadas: 1, cerradas: 0 },
      { retoId: 'b', titulo: 'Huerto', estado: 'CERRADO', pendientes: 0, confirmadas: 0, cerradas: 2 },
    ]);
    const suma = (k) => panel.porReto.reduce((n, r) => n + r[k], 0);
    expect(panel.totales).toEqual({ pendientes: suma('pendientes'), confirmadas: suma('confirmadas'), cerradas: suma('cerradas') });
  });

  it('IMP-10: un organizador sin retos ve totales en cero', () => {
    expect(panelDeParticipacion({ actor: org('org-9'), retos, postulaciones })).toEqual({
      totales: { pendientes: 0, confirmadas: 0, cerradas: 0 },
      porReto: [],
    });
  });

  it('IMP-10: solo un organizador consulta el panel', () => {
    expect(() => panelDeParticipacion({ actor: { id: 'v1', rol: 'voluntario' }, retos, postulaciones })).toThrow(
      expect.objectContaining({ code: 'NO_AUTORIZADO' }),
    );
  });
});
