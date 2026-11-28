import { describe, it, expect } from 'vitest';
import { seSolapan, conflictosDeHorario } from '../../src/domain/horario.js';

const h = (dia, inicio, fin) => ({ dia, inicio, fin });

describe('IMP-07 seSolapan', () => {
  it('IMP-07 CA1: mismo día y horas que se cruzan → choque', () => {
    expect(seSolapan(h('sabado', '10:00', '12:00'), h('sabado', '11:00', '13:00'))).toBe(true);
  });

  it('IMP-07: un horario contenido dentro de otro también choca', () => {
    expect(seSolapan(h('sabado', '09:00', '13:00'), h('sabado', '10:00', '11:00'))).toBe(true);
  });

  it('IMP-07 borde: 09:00–12:00 frente a 12:00–14:00 no choca (uno termina cuando empieza el otro)', () => {
    expect(seSolapan(h('sabado', '09:00', '12:00'), h('sabado', '12:00', '14:00'))).toBe(false);
  });

  it('IMP-07: días distintos nunca chocan', () => {
    expect(seSolapan(h('sabado', '10:00', '12:00'), h('domingo', '10:00', '12:00'))).toBe(false);
  });
});

describe('IMP-07 conflictosDeHorario', () => {
  const retos = [
    { id: 'r-1', titulo: 'Mural', horario: h('sabado', '10:00', '12:00') },
    { id: 'r-2', titulo: 'Tutoría', horario: h('sabado', '11:00', '13:00') },
    { id: 'r-3', titulo: 'Huerto', horario: h('domingo', '08:00', '10:00') },
    { id: 'r-4', titulo: 'Limpieza', horario: h('sabado', '11:30', '12:30') },
  ];
  const porId = (id) => retos.find((r) => r.id === id);

  it('IMP-07 CA1: advierte los retos vigentes del voluntario que chocan con el nuevo', () => {
    const postulaciones = [
      { retoId: 'r-1', voluntarioId: 'vol-1', estado: 'CONFIRMADA' },
      { retoId: 'r-3', voluntarioId: 'vol-1', estado: 'PENDIENTE' },
    ];
    const conflictos = conflictosDeHorario({ reto: porId('r-2'), voluntarioId: 'vol-1', postulaciones, retos });
    expect(conflictos.map((r) => r.id)).toEqual(['r-1']);
  });

  it('IMP-07: las postulaciones rechazadas o de otros voluntarios no generan aviso', () => {
    const postulaciones = [
      { retoId: 'r-1', voluntarioId: 'vol-1', estado: 'RECHAZADA' },
      { retoId: 'r-4', voluntarioId: 'vol-2', estado: 'CONFIRMADA' },
    ];
    expect(conflictosDeHorario({ reto: porId('r-2'), voluntarioId: 'vol-1', postulaciones, retos })).toEqual([]);
  });

  it('IMP-07 CA2: detectar el conflicto no crea ni modifica postulaciones (no hay inscripción automática)', () => {
    const postulaciones = [{ retoId: 'r-1', voluntarioId: 'vol-1', estado: 'PENDIENTE' }];
    const copia = structuredClone(postulaciones);
    conflictosDeHorario({ reto: porId('r-2'), voluntarioId: 'vol-1', postulaciones, retos });
    expect(postulaciones).toEqual(copia);
  });
});
