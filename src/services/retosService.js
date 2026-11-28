import { DomainError } from '../domain/errors.js';
import { crearReto, publicar, cancelar } from '../domain/reto.js';
import { enviarEvidencia, validarCierre } from '../domain/cierre.js';
import { alternativasPorCancelacion } from '../domain/alternativas.js';
import { esOrganizadorDe } from '../domain/postulacion.js';
import { panelDeParticipacion } from '../domain/panel.js';

/** Fecha la última transición del historial (el dominio no conoce el reloj). */
const fecharUltima = (reto) => {
  const historial = [...(reto.historial ?? [])];
  const ultima = historial.at(-1);
  if (ultima && !ultima.en) historial[historial.length - 1] = { ...ultima, en: new Date().toISOString() };
  return { ...reto, historial };
};

/** Lado del organizador: publicar (IMP-03), evidencias y cierre (IMP-08), cancelar con alternativas (IMP-09). */
export function retosService(repo) {
  const retos = () => [...repo.retos.values()];
  const postulaciones = () => [...repo.postulaciones.values()];
  const retoOFallar = (id) => {
    const reto = repo.retos.get(id);
    if (!reto) throw new DomainError('NO_ENCONTRADO', `No existe el reto ${id}.`);
    return reto;
  };
  const guardarReto = (reto) => {
    const fechado = fecharUltima(reto);
    repo.retos.set(fechado.id, fechado);
    return fechado;
  };

  return {
    deOrganizador: (actor) => retos().filter((r) => r.organizadorId === actor.id),

    panel: (actor) => panelDeParticipacion({ actor, retos: retos(), postulaciones: postulaciones() }),

    crear: (actor, datos) => guardarReto({ id: repo.nuevoId('r'), ...crearReto({ actor, datos }) }),

    publicar: (actor, retoId) => guardarReto(publicar({ actor, reto: retoOFallar(retoId) })),

    cancelar(actor, retoId, motivo) {
      const reto = guardarReto(cancelar({ actor, reto: retoOFallar(retoId), motivo }));
      const afectados = postulaciones()
        .filter((p) => p.retoId === retoId && ['PENDIENTE', 'CONFIRMADA'].includes(p.estado))
        .map((p) => p.voluntarioId);
      const alternativas = alternativasPorCancelacion({ cancelado: reto, retos: retos(), postulaciones: postulaciones() });
      return { reto, afectados, alternativas };
    },

    alternativas(retoId) {
      const reto = retoOFallar(retoId);
      if (reto.estado !== 'CANCELADO') return [];
      return alternativasPorCancelacion({ cancelado: reto, retos: retos(), postulaciones: postulaciones() });
    },

    enviarEvidencia(actor, retoId, descripcion) {
      const reto = retoOFallar(retoId);
      const nueva = enviarEvidencia({ actor, reto, postulaciones: postulaciones(), descripcion });
      const guardada = { id: repo.nuevoId('e'), ...nueva, enviadaEn: new Date().toISOString() };
      repo.evidencias.set(guardada.id, guardada);
      return guardada;
    },

    evidenciasDe(actor, retoId) {
      const reto = retoOFallar(retoId);
      if (!esOrganizadorDe(actor, reto)) {
        throw new DomainError('NO_AUTORIZADO', 'Solo el organizador de este reto revisa sus evidencias.');
      }
      return [...repo.evidencias.values()].filter((e) => e.retoId === retoId);
    },

    validarCierre(actor, evidenciaId, aprobar) {
      const evidencia = repo.evidencias.get(evidenciaId);
      if (!evidencia) throw new DomainError('NO_ENCONTRADO', `No existe la evidencia ${evidenciaId}.`);
      if (typeof aprobar !== 'boolean') {
        throw new DomainError('VALIDACION', 'Indica si apruebas la evidencia.', {
          errors: [{ pointer: '#/aprobar', detail: 'Debe ser true o false.' }],
        });
      }
      const r = validarCierre({ actor, reto: retoOFallar(evidencia.retoId), evidencia, aprobar });
      const revisada = { ...r.evidencia, revisadaEn: new Date().toISOString(), revisadaPor: actor.id };
      repo.evidencias.set(revisada.id, revisada);
      return { evidencia: revisada, reto: guardarReto(r.reto) };
    },
  };
}
