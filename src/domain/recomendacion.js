// IMP-04: recomendaciones por reglas transparentes. Solo sugiere; nunca postula ni inscribe.
import { cabeEn } from './horario.js';

function razonesPara(voluntario, reto) {
  const habilidades = (reto.habilidades ?? [])
    .filter((h) => (voluntario.habilidades ?? []).includes(h))
    .map((h) => `Habilidad coincidente: ${h}`);
  const franja = reto.horario && (voluntario.disponibilidad ?? []).find((d) => cabeEn(reto.horario, d));
  const horario = franja ? [`Horario dentro de tu disponibilidad (${franja.dia} ${franja.inicio}–${franja.fin})`] : [];
  return [...habilidades, ...horario];
}

export function recomendar({ voluntario, retos }) {
  return retos
    .filter((reto) => reto.estado === 'PUBLICADO')
    .map((reto) => ({ reto, razones: razonesPara(voluntario, reto) }))
    .filter(({ razones }) => razones.length > 0)
    .map(({ reto, razones }) => ({ retoId: reto.id, titulo: reto.titulo, coincidencias: razones.length, razones }))
    .sort((a, b) => b.coincidencias - a.coincidencias);
}
