import { DomainError } from '../domain/errors.js';
import { validarPerfil } from '../domain/perfil.js';
import { filtrarCatalogo } from '../domain/catalogo.js';
import { recomendar } from '../domain/recomendacion.js';
import { conflictosDeHorario } from '../domain/horario.js';

const perfilPublico = ({ id, alias, rol, habilidades = [], intereses = [], disponibilidad = [] }) => ({
  id,
  alias,
  rol,
  habilidades,
  intereses,
  disponibilidad,
});

/** Lado del voluntario: perfil (IMP-01), catálogo (IMP-02), recomendaciones (IMP-04) y choques (IMP-07). */
export function voluntarioService(repo) {
  const retos = () => [...repo.retos.values()];
  const postulaciones = () => [...repo.postulaciones.values()];

  return {
    perfil: (usuario) => perfilPublico(usuario),

    actualizarPerfil(usuario, datos) {
      const actualizado = { ...usuario, ...validarPerfil(datos) };
      repo.usuarios.set(usuario.id, actualizado);
      return perfilPublico(actualizado);
    },

    catalogo: ({ habilidad, dia } = {}) =>
      filtrarCatalogo({ retos: retos(), postulaciones: postulaciones(), habilidad, dia }),

    reto(id) {
      const reto = repo.retos.get(id);
      if (!reto) throw new DomainError('NO_ENCONTRADO', `No existe el reto ${id}.`);
      return reto;
    },

    recomendaciones(voluntario) {
      const yaPostulados = new Set(
        postulaciones().filter((p) => p.voluntarioId === voluntario.id).map((p) => p.retoId),
      );
      const abiertos = filtrarCatalogo({ retos: retos(), postulaciones: postulaciones() }).filter(
        (r) => !yaPostulados.has(r.id),
      );
      return recomendar({ voluntario, retos: abiertos });
    },

    conflictos(voluntario, retoId) {
      const reto = this.reto(retoId);
      if (!reto.horario) return [];
      return conflictosDeHorario({
        reto,
        voluntarioId: voluntario.id,
        postulaciones: postulaciones(),
        retos: retos().filter((r) => r.horario),
      }).map(({ id, titulo, horario }) => ({ id, titulo, horario }));
    },
  };
}
