// IMP-09: alternativas para un reto cancelado. Solo sugiere; nunca postula ni inscribe a nadie.
import { cuposDisponibles } from './postulacion.js';

export function alternativasPorCancelacion({ cancelado, retos, postulaciones }) {
  const resultado = [];
  for (const r of retos) {
    if (r.id === cancelado.id || r.estado !== 'PUBLICADO') continue;
    if (cuposDisponibles(r, postulaciones) <= 0) continue;
    const razones = [];
    for (const h of r.habilidades ?? []) {
      if ((cancelado.habilidades ?? []).includes(h)) razones.push(`Misma habilidad: ${h}`);
    }
    if (r.horario && cancelado.horario && r.horario.dia === cancelado.horario.dia) {
      razones.push(`Mismo día: ${r.horario.dia}`);
    }
    if (razones.length > 0) resultado.push({ retoId: r.id, titulo: r.titulo, razones });
  }
  return resultado.sort((a, b) => b.razones.length - a.razones.length);
}
