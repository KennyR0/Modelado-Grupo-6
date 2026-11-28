import { describe, it, expect } from 'vitest';
import { crearReto, publicar } from '../../src/domain/reto.js';

const org = (id = 'org-1') => ({ id, rol: 'organizador' });
const datos = (over = {}) => ({
  titulo: 'Mural en la escuela',
  cupo: 3,
  habilidades: ['diseño'],
  horario: { dia: 'sabado', inicio: '10:00', fin: '12:00' },
  criterioCierre: 'Foto del mural terminado',
  ...over,
});
const errorDe = (fn) => {
  try {
    fn();
  } catch (e) {
    return e;
  }
  throw new Error('se esperaba un error');
};

describe('IMP-03 crearReto', () => {
  it('IMP-03 CA1: crea el reto en BORRADOR, del organizador que lo publica, con historial inicial', () => {
    const reto = crearReto({ actor: org(), datos: datos() });
    expect(reto).toMatchObject({ organizadorId: 'org-1', estado: 'BORRADOR', cupo: 3, habilidades: ['diseño'] });
    expect(reto.historial.map((h) => h.estado)).toEqual(['BORRADOR']);
  });

  it('IMP-03 CA1: exige horario, cupo positivo, habilidades y criterio de cierre (422 con punteros)', () => {
    const e = errorDe(() =>
      crearReto({
        actor: org(),
        datos: { titulo: '', cupo: 0, habilidades: [], horario: { dia: 'sabado', inicio: '12:00', fin: '10:00' }, criterioCierre: ' ' },
      }),
    );
    expect(e.code).toBe('VALIDACION');
    expect(e.errors.map((x) => x.pointer)).toEqual(
      expect.arrayContaining(['#/titulo', '#/cupo', '#/habilidades', '#/horario', '#/criterioCierre']),
    );
  });

  it('IMP-03: un cupo decimal o negativo no es válido', () => {
    for (const cupo of [-1, 1.5, '3']) {
      const e = errorDe(() => crearReto({ actor: org(), datos: datos({ cupo }) }));
      expect(e.errors.map((x) => x.pointer)).toContain('#/cupo');
    }
  });

  it('IMP-03: solo un organizador crea retos', () => {
    expect(() => crearReto({ actor: { id: 'vol-1', rol: 'voluntario' }, datos: datos() })).toThrow(
      expect.objectContaining({ code: 'NO_AUTORIZADO' }),
    );
  });
});

describe('IMP-03 publicar', () => {
  const borrador = () => ({ id: 'r-1', organizadorId: 'org-1', ...crearReto({ actor: org(), datos: datos() }) });

  it('IMP-03 CA2: un borrador pasa a PUBLICADO (y solo entonces entra al catálogo) conservando el historial', () => {
    const publicado = publicar({ actor: org(), reto: borrador() });
    expect(publicado.estado).toBe('PUBLICADO');
    expect(publicado.historial.map((h) => h.estado)).toEqual(['BORRADOR', 'PUBLICADO']);
  });

  it('IMP-03: otro organizador no publica un reto ajeno', () => {
    expect(() => publicar({ actor: org('org-2'), reto: borrador() })).toThrow(
      expect.objectContaining({ code: 'NO_AUTORIZADO' }),
    );
  });

  it('IMP-03: no se publica dos veces', () => {
    const publicado = publicar({ actor: org(), reto: borrador() });
    expect(() => publicar({ actor: org(), reto: publicado })).toThrow(expect.objectContaining({ code: 'ESTADO_INVALIDO' }));
  });
});
