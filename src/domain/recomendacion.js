// IMP-04: recomendaciones por reglas transparentes. Solo sugiere; nunca postula ni inscribe.

const aMinutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function recomendar({ voluntario, retos }) {
  const resultado = [];
  for (const reto of retos) {
    if (reto.estado !== 'PUBLICADO') continue;
    const razones = [];
    for (const habilidad of reto.habilidades ?? []) {
      if ((voluntario.habilidades ?? []).includes(habilidad)) {
        razones.push(`Habilidad coincidente: ${habilidad}`);
      }
    }
    const franja = (voluntario.disponibilidad ?? []).find(
      (d) =>
        reto.horario &&
        d.dia === reto.horario.dia &&
        aMinutos(d.inicio) <= aMinutos(reto.horario.inicio) &&
        aMinutos(reto.horario.fin) <= aMinutos(d.fin),
    );
    if (franja) {
      razones.push(`Horario dentro de tu disponibilidad (${franja.dia} ${franja.inicio}–${franja.fin})`);
    }
    if (razones.length > 0) {
      resultado.push({ retoId: reto.id, titulo: reto.titulo, coincidencias: razones.length, razones });
    }
  }
  return resultado.sort((a, b) => b.coincidencias - a.coincidencias);
}
