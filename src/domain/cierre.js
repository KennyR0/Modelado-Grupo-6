// IMP-08: evidencia del voluntario y validación del cierre por el organizador.
import { DomainError } from './errors.js';
import { esOrganizadorDe } from './postulacion.js';
import { conTransicion } from './reto.js';

const confirmadoEn = (actor, reto, postulaciones) =>
  actor?.rol === 'voluntario' &&
  postulaciones.some((p) => p.retoId === reto.id && p.voluntarioId === actor.id && p.estado === 'CONFIRMADA');

export function enviarEvidencia({ actor, reto, postulaciones, descripcion }) {
  if (!confirmadoEn(actor, reto, postulaciones)) {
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

// Regla del docente: solo un organizador (el dueño del reto) valida el cierre.
export function validarCierre({ actor, reto, evidencia, aprobar }) {
  if (!esOrganizadorDe(actor, reto)) {
    throw new DomainError('NO_AUTORIZADO', 'Solo el organizador de este reto valida el cierre.');
  }
  if (evidencia.estado !== 'PENDIENTE_REVISION') {
    throw new DomainError('ESTADO_INVALIDO', 'Esta evidencia ya fue revisada.');
  }
  return aprobar
    ? { evidencia: { ...evidencia, estado: 'APROBADA' }, reto: conTransicion(reto, 'CERRADO') }
    : { evidencia: { ...evidencia, estado: 'RECHAZADA' }, reto };
}
