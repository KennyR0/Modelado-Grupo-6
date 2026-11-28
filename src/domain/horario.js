// IMP-07: reglas de horario. Solo informan; nunca crean ni cambian postulaciones.

const ESTADOS_VIGENTES = ['PENDIENTE', 'CONFIRMADA'];

export const aMinutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Dos franjas chocan si son el mismo día y se cruzan (terminar justo cuando empieza la otra no choca). */
export function seSolapan(a, b) {
  return a.dia === b.dia && aMinutos(a.inicio) < aMinutos(b.fin) && aMinutos(b.inicio) < aMinutos(a.fin);
}

/** La franja `interior` cabe completa dentro de `exterior`. */
export function cabeEn(interior, exterior) {
  return (
    interior.dia === exterior.dia &&
    aMinutos(exterior.inicio) <= aMinutos(interior.inicio) &&
    aMinutos(interior.fin) <= aMinutos(exterior.fin)
  );
}

export function conflictosDeHorario({ reto, voluntarioId, postulaciones, retos }) {
  const idsVigentes = new Set(
    postulaciones
      .filter((p) => p.voluntarioId === voluntarioId && ESTADOS_VIGENTES.includes(p.estado))
      .map((p) => p.retoId),
  );
  return retos.filter((otro) => otro.id !== reto.id && idsVigentes.has(otro.id) && seSolapan(otro.horario, reto.horario));
}
