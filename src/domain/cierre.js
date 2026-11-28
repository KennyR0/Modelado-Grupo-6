// IMP-08: evidencia del voluntario y validación del cierre por el organizador.
import { DomainError } from './errors.js';

export function enviarEvidencia({ actor, reto, postulaciones, descripcion }) {
  const confirmado = postulaciones.some(
    (p) => p.retoId === reto.id && p.voluntarioId === actor.id && p.estado === 'CONFIRMADA',
  );
  if (actor.rol !== 'voluntario' || !confirmado) {
    throw new DomainError('NO_AUTORIZADO', 'Solo un voluntario confirmado en este reto envía evidencia.');
  }
  if (reto.estado !== 'PUBLICADO') {
    throw new DomainError('ESTADO_INVALIDO', `"${reto.titulo}" ya no recibe evidencias.`);
  }
  if (typeof descripcion !== 'string' || descripcion.trim() === '') {
    throw new DomainError('VALIDACION', 'Describe la evidencia.', {
      errors: [{ pointer: '#/descripcion', detail: 'Escribe qué hiciste y cómo se cumple el criterio de cierre.' }],
    });
  }
  return { retoId: reto.id, voluntarioId: actor.id, descripcion: descripcion.trim(), estado: 'PENDIENTE_REVISION' };
}

export function validarCierre({ actor, reto, evidencia, aprobar }) {
  if (actor.rol !== 'organizador' || actor.id !== reto.organizadorId) {
    throw new DomainError('NO_AUTORIZADO', 'Solo el organizador de este reto valida el cierre.');
  }
  if (evidencia.estado !== 'PENDIENTE_REVISION') {
    throw new DomainError('ESTADO_INVALIDO', 'Esta evidencia ya fue revisada.');
  }
  if (aprobar) {
    return {
      evidencia: { ...evidencia, estado: 'APROBADA' },
      reto: { ...reto, estado: 'CERRADO', historial: [...(reto.historial ?? []), { estado: 'CERRADO' }] },
    };
  }
  return { evidencia: { ...evidencia, estado: 'RECHAZADA' }, reto };
}
