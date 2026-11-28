// IMP-02: catálogo de retos abiertos con filtros por habilidad y día.
import { cuposDisponibles } from './postulacion.js';

export function filtrarCatalogo({ retos, postulaciones, habilidad, dia }) {
  return retos
    .filter((r) => r.estado === 'PUBLICADO')
    .map((r) => ({ ...r, cuposDisponibles: cuposDisponibles(r, postulaciones) }))
    .filter((r) => r.cuposDisponibles > 0)
    .filter((r) => !habilidad || (r.habilidades ?? []).includes(habilidad))
    .filter((r) => !dia || r.horario?.dia === dia);
}
