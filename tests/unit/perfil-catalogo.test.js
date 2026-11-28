import { describe, it, expect } from 'vitest';
import { validarPerfil } from '../../src/domain/perfil.js';
import { filtrarCatalogo } from '../../src/domain/catalogo.js';

const errorDe = (fn) => {
  try {
    fn();
  } catch (e) {
    return e;
  }
  throw new Error('se esperaba un error');
};

describe('IMP-01 validarPerfil', () => {
  const valido = {
    habilidades: ['diseño', ' Redacción '],
    intereses: ['educación'],
    disponibilidad: [{ dia: 'sabado', inicio: '09:00', fin: '13:00' }],
  };

  it('IMP-01 CA1: acepta habilidades, intereses y disponibilidad y los normaliza', () => {
    expect(validarPerfil(valido)).toEqual({
      habilidades: ['diseño', 'redacción'],
      intereses: ['educación'],
      disponibilidad: [{ dia: 'sabado', inicio: '09:00', fin: '13:00' }],
    });
  });

  it('IMP-01 CA2: rechaza un correo electrónico escrito en el perfil', () => {
    const e = errorDe(() => validarPerfil({ ...valido, intereses: ['escríbeme a ana@correo.com'] }));
    expect(e.code).toBe('VALIDACION');
    expect(e.errors).toContainEqual(expect.objectContaining({ pointer: '#/intereses/0' }));
  });

  it('IMP-01 CA2: rechaza un número de teléfono escrito en el perfil', () => {
    const e = errorDe(() => validarPerfil({ ...valido, habilidades: ['diseño', '099 123 4567'] }));
    expect(e.errors).toContainEqual(expect.objectContaining({ pointer: '#/habilidades/1' }));
  });

  it('IMP-01 CA2: rechaza campos de contacto (email, telefono)', () => {
    const e = errorDe(() => validarPerfil({ ...valido, email: 'x@y.com', telefono: '0991234567' }));
    expect(e.errors.map((x) => x.pointer)).toEqual(expect.arrayContaining(['#/email', '#/telefono']));
  });

  it('IMP-01: exige al menos una habilidad y franjas con día válido e inicio antes del fin', () => {
    const e = errorDe(() =>
      validarPerfil({ habilidades: [], intereses: [], disponibilidad: [{ dia: 'feriado', inicio: '14:00', fin: '10:00' }] }),
    );
    expect(e.errors.map((x) => x.pointer)).toEqual(
      expect.arrayContaining(['#/habilidades', '#/disponibilidad/0/dia', '#/disponibilidad/0']),
    );
  });
});

describe('IMP-02 filtrarCatalogo', () => {
  const retos = [
    { id: 'a', estado: 'PUBLICADO', cupo: 2, habilidades: ['diseño'], horario: { dia: 'sabado', inicio: '10:00', fin: '12:00' } },
    { id: 'lleno', estado: 'PUBLICADO', cupo: 1, habilidades: ['diseño'], horario: { dia: 'sabado', inicio: '10:00', fin: '12:00' } },
    { id: 'borr', estado: 'BORRADOR', cupo: 3, habilidades: ['diseño'], horario: { dia: 'sabado', inicio: '10:00', fin: '12:00' } },
    { id: 'dom', estado: 'PUBLICADO', cupo: 3, habilidades: ['ambiente'], horario: { dia: 'domingo', inicio: '08:00', fin: '10:00' } },
  ];
  const postulaciones = [{ retoId: 'lleno', voluntarioId: 'v', estado: 'CONFIRMADA' }];

  it('IMP-02 CA1: muestra solo retos publicados con cupo abierto (ni borradores ni llenos)', () => {
    const lista = filtrarCatalogo({ retos, postulaciones });
    expect(lista.map((r) => r.id)).toEqual(['a', 'dom']);
    expect(lista[0].cuposDisponibles).toBe(2);
  });

  it('IMP-02 CA2: filtra por habilidad y por día', () => {
    expect(filtrarCatalogo({ retos, postulaciones, habilidad: 'ambiente' }).map((r) => r.id)).toEqual(['dom']);
    expect(filtrarCatalogo({ retos, postulaciones, dia: 'sabado' }).map((r) => r.id)).toEqual(['a']);
  });

  it('IMP-02 CA2: un filtro sin resultados devuelve lista vacía (estado vacío en la interfaz)', () => {
    expect(filtrarCatalogo({ retos, postulaciones, habilidad: 'cocina' })).toEqual([]);
  });
});
