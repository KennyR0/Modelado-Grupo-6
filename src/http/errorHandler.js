// Traduce errores a application/problem+json (RFC 9457).
const MAPA = {
  VALIDACION: [422, 'validation-error', 'Datos inválidos'],
  NO_AUTENTICADO: [401, 'unauthenticated', 'Selecciona un usuario demo'],
  NO_AUTORIZADO: [403, 'forbidden-role', 'No tienes permiso para esta acción'],
  NO_ENCONTRADO: [404, 'not-found', 'Recurso no encontrado'],
  CUPO_LLENO: [409, 'slots-full', 'No hay cupos disponibles'],
  POSTULACION_DUPLICADA: [409, 'duplicate-application', 'Ya postulaste a este reto'],
  ESTADO_INVALIDO: [409, 'invalid-state', 'El reto no admite esta acción'],
  HORARIO_INCOMPATIBLE: [409, 'schedule-conflict', 'Choque de horario'],
};

export function problem(res, req, { status, slug, title, detail, errors }) {
  res
    .status(status)
    .type('application/problem+json')
    .json({
      type: slug ? `/problems/${slug}` : 'about:blank',
      title,
      status,
      detail,
      instance: req.originalUrl,
      ...(errors && { errors }),
    });
}

export function notFound(req, res) {
  problem(res, req, {
    status: 404,
    slug: 'not-found',
    title: 'Recurso no encontrado',
    detail: `No existe ${req.method} ${req.path}.`,
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let [status, slug, title] = MAPA[err.code] ?? [500, null, 'Error interno'];
  let detail = err.detail;
  if (!err.code && err.status === 400) {
    // JSON mal formado (body-parser)
    [status, slug, title] = [400, 'bad-request', 'Solicitud mal formada'];
    detail = 'El cuerpo de la solicitud no es JSON válido.';
  }
  if (status === 500) {
    console.error(err); // la traza va al log del servidor, nunca al cliente
    detail = 'Ocurrió un error inesperado. Intenta de nuevo.';
  }
  problem(res, req, { status, slug, title, detail, errors: err.errors });
}
