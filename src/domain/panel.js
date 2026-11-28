// IMP-10: panel de participación del organizador.
// pendientes = postulaciones por decidir · confirmadas = aceptadas en retos abiertos
// cerradas = aceptadas en retos con cierre validado (participación completada).
import { DomainError } from './errors.js';

const contarPorReto = (reto, postulaciones) => {
  const delReto = postulaciones.filter((p) => p.retoId === reto.id);
  const confirmadas = delReto.filter((p) => p.estado === 'CONFIRMADA').length;
  const cerrado = reto.estado === 'CERRADO';
  return {
    retoId: reto.id,
    titulo: reto.titulo,
    estado: reto.estado,
    pendientes: delReto.filter((p) => p.estado === 'PENDIENTE').length,
    confirmadas: cerrado ? 0 : confirmadas,
    cerradas: cerrado ? confirmadas : 0,
  };
};

export function panelDeParticipacion({ actor, retos, postulaciones }) {
  if (actor?.rol !== 'organizador') {
    throw new DomainError('NO_AUTORIZADO', 'Solo un organizador consulta el panel de participación.');
  }
  const porReto = retos.filter((r) => r.organizadorId === actor.id).map((r) => contarPorReto(r, postulaciones));
  const sumar = (clave) => porReto.reduce((n, r) => n + r[clave], 0);
  return {
    totales: { pendientes: sumar('pendientes'), confirmadas: sumar('confirmadas'), cerradas: sumar('cerradas') },
    porReto,
  };
}
