import { DomainError } from '../domain/errors.js';
import { postular, decidir, esOrganizadorDe } from '../domain/postulacion.js';

/** Orquesta el dominio de postulaciones (IMP-05/06) sobre el repositorio. */
export function postulacionesService(repo) {
  const retoOFallar = (id) => {
    const reto = repo.retos.get(id);
    if (!reto) throw new DomainError('NO_ENCONTRADO', `No existe el reto ${id}.`);
    return reto;
  };
  const todas = () => [...repo.postulaciones.values()];

  return {
    postular(voluntario, retoId) {
      const reto = retoOFallar(retoId);
      const nueva = postular({ reto, voluntario, postulaciones: todas() });
      const guardada = { id: repo.nuevoId('p'), ...nueva, creadaEn: new Date().toISOString() };
      repo.postulaciones.set(guardada.id, guardada);
      return guardada;
    },

    decidir(actor, postulacionId, decision) {
      const postulacion = repo.postulaciones.get(postulacionId);
      if (!postulacion) {
        throw new DomainError('NO_ENCONTRADO', `No existe la postulación ${postulacionId}.`);
      }
      const reto = retoOFallar(postulacion.retoId);
      const decidida = decidir({ actor, reto, postulacion, postulaciones: todas(), decision });
      const guardada = { ...decidida, decididaEn: new Date().toISOString(), decididaPor: actor.id };
      repo.postulaciones.set(guardada.id, guardada);
      return guardada;
    },

    delReto(actor, retoId) {
      const reto = retoOFallar(retoId);
      if (!esOrganizadorDe(actor, reto)) {
        throw new DomainError('NO_AUTORIZADO', 'Solo el organizador de este reto ve sus postulaciones.');
      }
      return todas().filter((p) => p.retoId === retoId);
    },

    deVoluntario(voluntario) {
      return todas().filter((p) => p.voluntarioId === voluntario.id);
    },
  };
}
