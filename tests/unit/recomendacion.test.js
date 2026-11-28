import { describe, it, expect } from 'vitest';
import { recomendar } from '../../src/domain/recomendacion.js';

const voluntario = {
  id: 'vol-1',
  rol: 'voluntario',
  habilidades: ['diseño', 'redacción'],
  intereses: ['educación'],
  disponibilidad: [{ dia: 'sabado', inicio: '09:00', fin: '13:00' }],
};
const reto = (id, habilidades, horario, over = {}) => ({
  id,
  titulo: `Reto ${id}`,
  estado: 'PUBLICADO',
  cupo: 2,
  habilidades,
  horario,
  ...over,
});

describe('IMP-04 recomendar', () => {
  it('IMP-04 CA1: cada recomendación explica las habilidades y el horario que coinciden', () => {
    const [rec] = recomendar({
      voluntario,
      retos: [reto('r-1', ['diseño'], { dia: 'sabado', inicio: '10:00', fin: '12:00' })],
    });
    expect(rec.retoId).toBe('r-1');
    expect(rec.razones).toEqual([
      'Habilidad coincidente: diseño',
      'Horario dentro de tu disponibilidad (sabado 09:00–13:00)',
    ]);
  });

  it('IMP-04: ordena por número de coincidencias y omite retos sin ninguna', () => {
    const recs = recomendar({
      voluntario,
      retos: [
        reto('solo-horario', ['cocina'], { dia: 'sabado', inicio: '10:00', fin: '11:00' }),
        reto('nada', ['cocina'], { dia: 'lunes', inicio: '10:00', fin: '11:00' }),
        reto('todo', ['diseño', 'redacción'], { dia: 'sabado', inicio: '09:30', fin: '12:00' }),
      ],
    });
    expect(recs.map((r) => r.retoId)).toEqual(['todo', 'solo-horario']);
    expect(recs[0].coincidencias).toBe(3);
  });

  it('IMP-04: un horario fuera de la disponibilidad no cuenta como coincidencia de horario', () => {
    const [rec] = recomendar({
      voluntario,
      retos: [reto('r-1', ['diseño'], { dia: 'sabado', inicio: '12:00', fin: '14:00' })],
    });
    expect(rec.razones).toEqual(['Habilidad coincidente: diseño']);
  });

  it('IMP-04 CA2: recomendar no crea postulación ni inscripción (solo sugiere)', () => {
    const postulaciones = [];
    const recs = recomendar({
      voluntario,
      retos: [reto('r-1', ['diseño'], { dia: 'sabado', inicio: '10:00', fin: '12:00' })],
      postulaciones,
    });
    expect(postulaciones).toEqual([]);
    expect(recs[0]).not.toHaveProperty('estado');
  });

  it('IMP-04: no recomienda retos que no están publicados', () => {
    const recs = recomendar({
      voluntario,
      retos: [reto('b', ['diseño'], { dia: 'sabado', inicio: '10:00', fin: '12:00' }, { estado: 'BORRADOR' })],
    });
    expect(recs).toEqual([]);
  });
});
