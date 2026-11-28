// IMP-03: el organizador crea retos en borrador y los publica. El historial conserva cada transición.
import { DomainError } from './errors.js';
import { aMinutos } from './horario.js';
import { DIAS } from './perfil.js';
import { esOrganizadorDe } from './postulacion.js';

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const textoVacio = (v) => typeof v !== 'string' || v.trim() === '';

function validar(datos) {
  const errors = [];
  if (textoVacio(datos.titulo)) errors.push({ pointer: '#/titulo', detail: 'Escribe un título.' });
  if (!Number.isInteger(datos.cupo) || datos.cupo <= 0) {
    errors.push({ pointer: '#/cupo', detail: 'El cupo debe ser un número entero mayor que 0.' });
  }
  if (!Array.isArray(datos.habilidades) || datos.habilidades.filter((h) => !textoVacio(h)).length === 0) {
    errors.push({ pointer: '#/habilidades', detail: 'Indica al menos una habilidad.' });
  }
  const h = datos.horario ?? {};
  if (!DIAS.includes(h.dia) || !HORA.test(h.inicio ?? '') || !HORA.test(h.fin ?? '') || aMinutos(h.inicio) >= aMinutos(h.fin)) {
    errors.push({ pointer: '#/horario', detail: 'Indica día válido y hora de inicio anterior a la de fin (HH:MM).' });
  }
  if (textoVacio(datos.criterioCierre)) {
    errors.push({ pointer: '#/criterioCierre', detail: 'Describe el criterio de cierre.' });
  }
  if (errors.length > 0) throw new DomainError('VALIDACION', 'Revisa los datos del reto.', { errors });
}

export function crearReto({ actor, datos = {} }) {
  if (actor?.rol !== 'organizador') {
    throw new DomainError('NO_AUTORIZADO', 'Solo un organizador publica retos.');
  }
  validar(datos);
  return {
    titulo: datos.titulo.trim(),
    organizadorId: actor.id,
    estado: 'BORRADOR',
    cupo: datos.cupo,
    habilidades: datos.habilidades.map((x) => x.trim().toLowerCase()).filter(Boolean),
    horario: { dia: datos.horario.dia, inicio: datos.horario.inicio, fin: datos.horario.fin },
    criterioCierre: datos.criterioCierre.trim(),
    historial: [{ estado: 'BORRADOR' }],
  };
}

/** Cambia el estado del reto y agrega la transición al historial (nunca se borra historial). */
export const conTransicion = (reto, estado, extra = {}) => ({
  ...reto,
  estado,
  historial: [...(reto.historial ?? []), { estado, ...extra }],
});

export function publicar({ actor, reto }) {
  if (!esOrganizadorDe(actor, reto)) {
    throw new DomainError('NO_AUTORIZADO', 'Solo el organizador de este reto lo publica.');
  }
  if (reto.estado !== 'BORRADOR') {
    throw new DomainError('ESTADO_INVALIDO', `El reto está ${reto.estado}; solo se publica un borrador.`);
  }
  return conTransicion(reto, 'PUBLICADO');
}

// IMP-09 (cambio de requisito): cancelar deja de admitir postulaciones y conserva el historial.
export function cancelar({ actor, reto, motivo }) {
  if (!esOrganizadorDe(actor, reto)) {
    throw new DomainError('NO_AUTORIZADO', 'Solo el organizador de este reto lo cancela.');
  }
  if (reto.estado !== 'BORRADOR' && reto.estado !== 'PUBLICADO') {
    throw new DomainError('ESTADO_INVALIDO', `El reto está ${reto.estado}; ya no se puede cancelar.`);
  }
  const textoMotivo = typeof motivo === 'string' && motivo.trim() !== '' ? motivo.trim() : undefined;
  return conTransicion(reto, 'CANCELADO', textoMotivo ? { motivo: textoMotivo } : {});
}
