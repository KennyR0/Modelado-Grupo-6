// IMP-07: detección de choques de horario. Solo informa; nunca crea ni cambia postulaciones.

const aMinutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function seSolapan(a, b) {
  if (a.dia !== b.dia) return false;
  return aMinutos(a.inicio) < aMinutos(b.fin) && aMinutos(b.inicio) < aMinutos(a.fin);
}

export function conflictosDeHorario({ reto, voluntarioId, postulaciones, retos }) {
  const vigentes = postulaciones.filter(
    (p) => p.voluntarioId === voluntarioId && (p.estado === 'PENDIENTE' || p.estado === 'CONFIRMADA'),
  );
  const resultado = [];
  for (const p of vigentes) {
    const otro = retos.find((r) => r.id === p.retoId);
    if (otro && otro.id !== reto.id && seSolapan(otro.horario, reto.horario)) {
      resultado.push(otro);
    }
  }
  return resultado;
}
