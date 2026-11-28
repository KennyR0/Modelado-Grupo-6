// IMP-09: alternativas para un reto cancelado. Solo sugiere; nunca postula ni inscribe a nadie.
import { filtrarCatalogo } from './catalogo.js';

function razonesFrente(cancelado, otro) {
  const habilidades = (otro.habilidades ?? [])
    .filter((h) => (cancelado.habilidades ?? []).includes(h))
    .map((h) => `Misma habilidad: ${h}`);
  const mismoDia = otro.horario?.dia && otro.horario.dia === cancelado.horario?.dia;
  return mismoDia ? [...habilidades, `Mismo día: ${otro.horario.dia}`] : habilidades;
}

export function alternativasPorCancelacion({ cancelado, retos, postulaciones }) {
  return filtrarCatalogo({ retos, postulaciones }) // misma regla del catálogo: publicado y con cupo
    .filter((r) => r.id !== cancelado.id)
    .map((r) => ({ retoId: r.id, titulo: r.titulo, razones: razonesFrente(cancelado, r) }))
    .filter((a) => a.razones.length > 0)
    .sort((a, b) => b.razones.length - a.razones.length);
}
