import { DomainError } from './errors.js';

export const DECISIONES = Object.freeze(['ACEPTAR', 'RECHAZAR']);

const confirmadasDe = (retoId, postulaciones) =>
  postulaciones.filter((p) => p.retoId === retoId && p.estado === 'CONFIRMADA').length;

export const cuposDisponibles = (reto, postulaciones) =>
  Math.max(0, reto.cupo - confirmadasDe(reto.id, postulaciones));

const hayCupo = (reto, postulaciones) => cuposDisponibles(reto, postulaciones) > 0;

export const esOrganizadorDe = (actor, reto) =>
  actor?.rol === 'organizador' && actor.id === reto.organizadorId;

// IMP-05: el voluntario solicita participar; nunca queda inscrito sin decisión humana.
export function postular({ reto, voluntario, postulaciones }) {
  if (reto.estado !== 'PUBLICADO') {
    throw new DomainError('ESTADO_INVALIDO', `"${reto.titulo}" no admite postulaciones.`);
  }
  if (postulaciones.some((p) => p.retoId === reto.id && p.voluntarioId === voluntario.id)) {
    throw new DomainError('POSTULACION_DUPLICADA', 'Ya tienes una postulación en este reto.');
  }
  if (!hayCupo(reto, postulaciones)) {
    throw new DomainError('CUPO_LLENO', `"${reto.titulo}" ya tiene ${reto.cupo}/${reto.cupo} confirmados.`);
  }
  return { retoId: reto.id, voluntarioId: voluntario.id, estado: 'PENDIENTE' };
}

// IMP-06: solo el organizador dueño del reto acepta o rechaza, sin superar el cupo.
export function decidir({ actor, reto, postulacion, postulaciones, decision }) {
  if (!esOrganizadorDe(actor, reto)) {
    throw new DomainError('NO_AUTORIZADO', 'Solo el organizador de este reto decide.');
  }
  if (!DECISIONES.includes(decision)) {
    throw new DomainError('VALIDACION', 'La decisión debe ser ACEPTAR o RECHAZAR.', {
      errors: [{ pointer: '#/decision', detail: `Valores permitidos: ${DECISIONES.join(', ')}` }],
    });
  }
  if (postulacion.estado !== 'PENDIENTE') {
    throw new DomainError('ESTADO_INVALIDO', 'La postulación ya fue decidida.');
  }
  if (decision === 'ACEPTAR' && !hayCupo(reto, postulaciones)) {
    throw new DomainError('CUPO_LLENO', 'Aceptarla superaría el cupo.');
  }
  return { ...postulacion, estado: decision === 'ACEPTAR' ? 'CONFIRMADA' : 'RECHAZADA' };
}
