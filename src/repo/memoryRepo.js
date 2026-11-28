/**
 * Repositorio en memoria (diseño simple: la persistencia no es parte del MVP).
 * Cada llamada crea datos frescos, así cada prueba arranca limpia.
 */
export function createRepo(seed = {}) {
  const porId = (lista = []) => new Map(lista.map((x) => [x.id, structuredClone(x)]));
  let secuencia = 0;
  return {
    usuarios: porId(seed.usuarios),
    retos: porId(seed.retos),
    postulaciones: porId(seed.postulaciones),
    evidencias: porId(seed.evidencias),
    nuevoId(prefijo) {
      secuencia += 1;
      return `${prefijo}-${secuencia}`;
    },
  };
}
